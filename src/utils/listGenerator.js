import { db } from "../services/db";
import recipes from "../data/recipes.json";

/**
 * Categorizes ingredients into supermarket aisles.
 */
export const categorizeIngredient = (name) => {
  const n = name.toLowerCase();
  if (
    ["chicken", "beef", "salmon", "pork", "shrimp", "egg", "meat", "fish"].some(
      (m) => n.includes(m),
    )
  )
    return "Meat & Fish 🥩";
  if (
    ["milk", "cheese", "butter", "yogurt", "parmesan", "cream"].some((m) =>
      n.includes(m),
    )
  )
    return "Dairy 🧀";
  if (
    ["rice", "pasta", "bread", "flour", "tortilla", "spaghetti", "oats"].some(
      (m) => n.includes(m),
    )
  )
    return "Grains 🌾";
  if (
    [
      "tomato",
      "onion",
      "garlic",
      "carrot",
      "broccoli",
      "lemon",
      "pepper",
      "spinach",
    ].some((m) => n.includes(m))
  )
    return "Produce 🥦";
  return "Pantry & Other 🧂";
};

/**
 * THE MASTER SYNC LOGIC
 * Rebuilds the list from the planner while preserving manual entries.
 */
export const generateShoppingList = async () => {
  // 1. ✅ PRESERVE MANUAL ENTRIES
  // We look for items that have the isManual flag so we don't delete them
  const currentList = await db.shoppingList.toArray();
  const manualItems = currentList.filter((item) => item.isManual === true);

  // 2. Fetch all necessary data
  const plan = await db.mealPlan.toArray();
  const customRecipes = await db.customRecipes.toArray();
  const allRecipes = [...recipes, ...customRecipes];
  const pantryItems = await db.pantry.toArray();
  const pantryNames = pantryItems.map((i) => i.name.toLowerCase().trim());

  const aggregatedList = {};

  // 3. Process ingredients from the Meal Plan
  plan.forEach((plannedItem) => {
    const recipe = allRecipes.find(
      (r) => String(r.id) === String(plannedItem.recipeId),
    );
    if (!recipe) return;

    // Scaling Logic (Target vs Base servings)
    const targetServings = plannedItem.servings || 2;
    const baseServings = recipe.serves || 2;
    const scaleFactor = targetServings / baseServings;

    recipe.ingredients.forEach((ing) => {
      let name,
        amount = 0,
        unit = "",
        isString = false;

      if (typeof ing === "object" && ing !== null) {
        name = ing.name.toLowerCase().trim();
        amount = (ing.amount || 0) * scaleFactor;
        unit = ing.unit || "";
      } else {
        // Handle simple strings
        name = ing.toLowerCase().trim();
        isString = true;
      }

      // ✅ PANTRY CHECK: Skip if already in your kitchen
      if (pantryNames.some((p) => name.includes(p))) return;

      // Aggregation: Group similar ingredients together
      if (aggregatedList[name]) {
        if (!isString) aggregatedList[name].amount += amount;
      } else {
        aggregatedList[name] = {
          originalName: name,
          amount: amount,
          unit: unit,
          category: categorizeIngredient(name),
          isString: isString,
          fullString: isString ? ing : "",
        };
      }
    });
  });

  // 4. ✅ UPDATE DATABASE WITHOUT LOSING DATA
  // Clear the table to remove old automated items
  await db.shoppingList.clear();

  // Add back the preserved manual items first
  for (const item of manualItems) {
    await db.shoppingList.add(item);
  }

  // Add the new planner-generated items
  for (const item of Object.values(aggregatedList)) {
    let label = "";
    if (item.isString) {
      label = item.fullString;
    } else {
      // Format numeric display (4.0 -> 4)
      const num = item.amount % 1 === 0 ? item.amount : item.amount.toFixed(1);
      label = `${num} ${item.unit} ${item.originalName}`.trim();
    }

    // ✅ DUPLICATE CHECK:
    // If we already have this ingredient in the manual list, don't add it again
    const alreadyExistsInManual = manualItems.some((m) =>
      m.ingredient.toLowerCase().includes(item.originalName),
    );

    if (!alreadyExistsInManual) {
      await db.shoppingList.add({
        ingredient: label,
        completed: false,
        category: item.category,
        isManual: false, // This marks the item as automated
      });
    }
  }
};

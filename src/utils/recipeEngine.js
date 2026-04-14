/**
 * Calculates how well a recipe matches the user's available ingredients.
 * Handles both simple strings and ingredient objects.
 */
export const calculateMatch = (userIngredients, recipeIngredients) => {
  if (!userIngredients || userIngredients.length === 0) return 0;

  const userInv = userIngredients
    .map((i) => i.toLowerCase().trim())
    .filter((i) => i !== "");

  if (userInv.length === 0) return 0;

  // Normalize recipe ingredients (handles strings OR objects {name, amount, unit})
  const recipeInv = recipeIngredients.map((i) => {
    const name = typeof i === "string" ? i : i.name;
    return name.toLowerCase().trim();
  });

  const matches = recipeInv.filter((reqIng) =>
    userInv.some(
      (userIng) => reqIng.includes(userIng) || userIng.includes(reqIng),
    ),
  );

  const percentage = (matches.length / recipeInv.length) * 100;
  return Math.round(percentage);
};

/**
 * ✅ PORTION SCALER LOGIC
 * Calculates the new amount based on servings.
 * @param {number} baseAmount - The amount in the original recipe
 * @param {number} baseServings - Original serving size (e.g., 2)
 * @param {number} targetServings - User selected serving size (e.g., 4)
 * @returns {string|number} - The mathematically scaled amount
 */
export const getScaledAmount = (baseAmount, baseServings, targetServings) => {
  // Return empty if no amount provided (for items like "Salt to taste")
  if (!baseAmount || isNaN(baseAmount)) return "";

  // Math: (Amount per 1 person) * Target People
  const result = (baseAmount / baseServings) * targetServings;

  // Clean up formatting:
  // If it's a whole number (4.0), show 4.
  // If it's a decimal (1.5), show 1.5.
  return Number.isInteger(result) ? result : result.toFixed(1);
};

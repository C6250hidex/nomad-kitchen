import Dexie from "dexie";

export const db = new Dexie("NomadKitchenDB");
db.version(1).stores({
  mealPlan: "++id, recipeId, name, image, date",
  shoppingList: "++id, ingredient, completed",
  favorites: "recipeId", // recipeId is the primary key here
});

db.version(2).stores({
  // Increased version to 2
  mealPlan: "++id, recipeId, name, image, date",
  shoppingList: "++id, ingredient, completed",
  favorites: "recipeId", // Primary key is recipeId to prevent duplicates
  settings: "key", // For theme and dietary preferences
});

db.version(3).stores({
  // Version 3
  mealPlan: "++id, recipeId, name, image, date",
  shoppingList: "++id, ingredient, completed",
  favorites: "recipeId",
  ratings: "recipeId", // Store ratings locally
  settings: "key",
});
db.version(4).stores({
  // Bump version to 4
  mealPlan: "++id, recipeId, name, image, date, servings",
  shoppingList: "++id, ingredient, completed, category",
  favorites: "recipeId",
  ratings: "recipeId",
  settings: "key",
  customRecipes: "++id, name, category, diet", // NEW TABLE
});
db.version(5).stores({
  // Bump version to 5
  mealPlan: "++id, recipeId, name, image, date, servings",
  shoppingList: "++id, ingredient, completed, category",
  favorites: "recipeId",
  ratings: "recipeId",
  settings: "key",
  customRecipes: "++id, name, category, diet",
  pantry: "++id, name", // ✅ NEW: Permanent Kitchen Items
});

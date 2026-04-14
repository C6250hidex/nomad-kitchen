import React, { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../services/db";
import recipes from "../data/recipes.json";
import { Heart, Trash2, ChevronRight, Utensils } from "lucide-react";
import RecipeModal from "../components/RecipeModal"; // ✅ Import Master Modal
import { useApp } from "../context/AppContext";

const Favorites = () => {
  const { showToast } = useApp();
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  // Database Queries
  const favItems = useLiveQuery(() => db.favorites.toArray()) || [];
  const customRecipes = useLiveQuery(() => db.customRecipes.toArray()) || [];

  // Logic to find full recipe data from either source
  const allAvailableRecipes = [...recipes, ...customRecipes];
  const favoriteRecipes = allAvailableRecipes.filter((r) =>
    favItems.some((f) => String(f.recipeId) === String(r.id)),
  );

  const removeFavorite = async (e, recipeId) => {
    e.stopPropagation(); // 👈 Prevents opening the modal when clicking remove
    await db.favorites.delete(recipeId);
    showToast("Removed from favorites.");
  };

  return (
    <div className="p-6 max-w-md mx-auto pb-24 text-left min-h-screen transition-colors dark:bg-gray-950">
      <header className="mb-8">
        <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight font-serif">
          Saved Recipes
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1 font-medium">
          Your personal collection
        </p>
      </header>

      {favoriteRecipes.length === 0 ? (
        <div className="text-center py-24 bg-white dark:bg-gray-900 rounded-[3rem] border-2 border-dashed border-gray-100 dark:border-gray-800 p-10 shadow-sm">
          <Heart
            size={48}
            className="mx-auto mb-4 text-gray-200 dark:text-gray-700"
          />
          <p className="text-gray-400 dark:text-gray-500 font-bold">
            No favorites yet
          </p>
          <p className="text-xs text-gray-300 dark:text-gray-600 mt-2">
            Heart your favorite recipes in Discover to see them here!
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {favoriteRecipes.map((recipe) => (
            <div
              key={recipe.id}
              onClick={() => setSelectedRecipe(recipe)} // ✅ OPENS MASTER MODAL
              className="bg-white dark:bg-gray-900 p-3 rounded-4xl border border-gray-100 dark:border-gray-800 flex gap-4 items-center group active:scale-[0.98] transition-all shadow-sm hover:shadow-md cursor-pointer relative"
            >
              {/* Recipe Image */}
              <div className="relative">
                <img
                  src={recipe.image}
                  className="w-20 h-20 rounded-3xl object-cover shadow-sm"
                  alt={recipe.name}
                />
                {recipe.isCustom && (
                  <div className="absolute -top-1 -left-1 bg-blue-500 w-3 h-3 rounded-full border-2 border-white dark:border-gray-900" />
                )}
              </div>

              {/* Text Info */}
              <div className="flex-1 pr-2">
                <h3 className="font-bold text-gray-800 dark:text-white leading-tight font-serif">
                  {recipe.name}
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] text-orange-500 font-black uppercase tracking-widest">
                    {recipe.diet}
                  </span>
                  <span className="text-gray-300 dark:text-gray-700">•</span>
                  <span className="text-[10px] text-gray-400 font-bold uppercase">
                    {recipe.time}m
                  </span>
                </div>
                <p className="text-[9px] text-gray-300 mt-2 flex items-center gap-1">
                  Tap to cook <ChevronRight size={10} />
                </p>
              </div>

              {/* Remove Heart Button */}
              <button
                onClick={(e) => removeFavorite(e, recipe.id)}
                className="p-3 text-red-400 dark:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-2xl transition-all active:scale-75"
              >
                <Heart size={20} fill="currentColor" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* ✅ FULL RECIPE OPTIONS MODAL */}
      {selectedRecipe && (
        <RecipeModal
          recipe={selectedRecipe}
          onClose={() => setSelectedRecipe(null)}
          showToast={showToast}
        />
      )}
    </div>
  );
};

export default Favorites;

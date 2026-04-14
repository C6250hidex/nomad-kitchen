import React, { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../services/db";
import recipes from "../data/recipes.json";
import { Calendar, Trash2, Users, ChevronRight } from "lucide-react";
import RecipeModal from "../components/RecipeModal";
import { useApp } from "../context/AppContext";

const Planner = () => {
  const { showToast } = useApp();
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  // Database Queries
  const plan = useLiveQuery(() => db.mealPlan.toArray()) || [];
  const customRecipes = useLiveQuery(() => db.customRecipes.toArray()) || [];

  const openRecipeDetails = (recipeId) => {
    // Combine both static and personal recipes to find the data
    const allRecipes = [...recipes, ...customRecipes];

    // We convert IDs to strings to ensure they match correctly
    const fullData = allRecipes.find((r) => String(r.id) === String(recipeId));

    if (fullData) {
      setSelectedRecipe(fullData);
    } else {
      showToast("Recipe data not found.");
    }
  };

  return (
    <div className="p-6 max-w-md mx-auto pb-24 text-left transition-colors dark:bg-gray-950 min-h-screen">
      <header className="mb-8">
        <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight font-serif">
          Meal Plan
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1 font-medium">
          Your upcoming culinary journey
        </p>
      </header>

      <div className="space-y-6">
        {plan.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-gray-900 rounded-4xl border-2 border-dashed border-gray-100 dark:border-gray-800 p-8 shadow-sm">
            <Calendar
              size={48}
              className="mx-auto text-gray-100 dark:text-gray-700 mb-4"
            />
            <p className="text-gray-400 dark:text-gray-500 font-bold">
              No meals planned yet.
            </p>
            <p className="text-xs text-gray-300 dark:text-gray-600 mt-2 italic">
              Browse recipes and add them to your schedule!
            </p>
          </div>
        ) : (
          plan.map((item) => (
            <div
              key={item.id}
              className="group relative bg-white dark:bg-gray-900 rounded-4xl p-2 border border-gray-100 dark:border-gray-800 flex items-center gap-4 transition-all active:scale-[0.98] shadow-sm hover:shadow-md"
            >
              {/* ✅ CLICKABLE AREA: Opens the full Modal */}
              <div
                className="flex items-center gap-4 flex-1 cursor-pointer"
                onClick={() => openRecipeDetails(item.recipeId)}
              >
                <img
                  src={item.image}
                  className="w-24 h-24 rounded-3xl object-cover shadow-sm"
                  alt={item.name}
                />
                <div className="flex-1 pr-2">
                  <span className="text-[10px] font-black text-orange-500 uppercase tracking-[0.2em]">
                    {item.date}
                  </span>
                  <h3 className="font-bold text-gray-800 dark:text-white text-lg leading-tight mt-1 font-serif">
                    {item.name}
                  </h3>

                  <div className="flex items-center gap-2 mt-1">
                    <Users
                      size={12}
                      className="text-gray-400 dark:text-gray-500"
                    />
                    <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-tighter">
                      {item.servings || 2} servings
                    </span>
                  </div>

                  <p className="text-[9px] text-orange-400 font-bold mt-2 flex items-center gap-1">
                    Tap to see steps <ChevronRight size={10} />
                  </p>
                </div>
              </div>

              {/* ✅ REMOVE BUTTON: StopPropagation prevents opening the modal */}
              <button
                onClick={(e) => {
                  e.stopPropagation(); // 👈 Stops the modal from opening
                  db.mealPlan.delete(item.id);
                  showToast("Meal removed from plan.");
                }}
                className="p-4 text-red-400 dark:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-3xl transition-all active:scale-75"
              >
                <Trash2 size={20} />
              </button>
            </div>
          ))
        )}
      </div>

      {/* ✅ MASTER MODAL INTEGRATION */}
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

export default Planner;

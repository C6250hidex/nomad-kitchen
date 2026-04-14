import React, { useState } from "react";
import { db } from "../services/db";
import { X, Plus, Trash2, Save, Utensils } from "lucide-react";
import { useApp } from "../context/AppContext";

const RecipeCreator = ({ onClose }) => {
  const { showToast } = useApp();
  const [formData, setFormData] = useState({
    name: "",
    category: "Dinner",
    diet: "General",
    time: 30,
    serves: 2,
    image: "https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=400",
    ingredients: [""],
    steps: [""],
    nutrition: { calories: 0, protein: 0, carbs: 0, fat: 0 },
  });

  const handleListChange = (index, value, type) => {
    const newList = [...formData[type]];
    newList[index] = value;
    setFormData({ ...formData, [type]: newList });
  };

  const addRow = (type) => {
    setFormData({ ...formData, [type]: [...formData[type], ""] });
  };

  const removeRow = (index, type) => {
    const newList = formData[type].filter((_, i) => i !== index);
    setFormData({ ...formData, [type]: newList });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.name || formData.ingredients[0] === "") {
      showToast("Please add a name and at least one ingredient!");
      return;
    }

    try {
      // We give it a unique string ID to distinguish it from static recipes
      const newRecipe = {
        ...formData,
        id: `custom_${Date.now()}`,
        isCustom: true,
      };

      await db.customRecipes.add(newRecipe);
      showToast("Recipe saved to your collection!");
      onClose();
    } catch (err) {
      console.error(err);
      showToast("Error saving recipe.");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-[200] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white dark:bg-gray-900 w-full max-w-2xl rounded-t-[2.5rem] sm:rounded-[2.5rem] max-h-[92vh] overflow-y-auto p-8 shadow-2xl animate-in slide-in-from-bottom duration-500">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-black text-gray-900 dark:text-white font-serif">
            Create Recipe
          </h2>
          <button
            onClick={onClose}
            className="p-2 bg-gray-100 dark:bg-gray-800 rounded-full"
          >
            <X />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-8">
          {/* Basic Info */}
          <div className="grid grid-cols-1 gap-6">
            <input
              type="text"
              placeholder="Recipe Name (e.g. Grandma's Pasta)"
              className="w-full p-4 rounded-2xl bg-gray-50 dark:bg-gray-800 border-none focus:ring-2 focus:ring-orange-500 font-bold"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />

            <div className="flex gap-4">
              <select
                className="flex-1 p-4 rounded-2xl bg-gray-50 dark:bg-gray-800 border-none font-bold"
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
              >
                <option>Breakfast</option>
                <option>Lunch</option>
                <option>Dinner</option>
                <option>Snack</option>
              </select>
              <input
                type="number"
                placeholder="Mins"
                className="w-24 p-4 rounded-2xl bg-gray-50 dark:bg-gray-800 border-none font-bold"
                value={formData.time}
                onChange={(e) =>
                  setFormData({ ...formData, time: e.target.value })
                }
              />
            </div>
          </div>

          {/* Ingredients Section */}
          <div>
            <h3 className="font-black text-gray-400 uppercase text-[10px] tracking-widest mb-4">
              Ingredients
            </h3>
            {formData.ingredients.map((ing, idx) => (
              <div key={idx} className="flex gap-2 mb-2">
                <input
                  type="text"
                  className="flex-1 p-3 rounded-xl bg-gray-50 dark:bg-gray-800 border-none text-sm"
                  value={ing}
                  onChange={(e) =>
                    handleListChange(idx, e.target.value, "ingredients")
                  }
                  placeholder="e.g. 2 cups Flour"
                />
                <button
                  type="button"
                  onClick={() => removeRow(idx, "ingredients")}
                  className="text-red-400 p-2"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => addRow("ingredients")}
              className="flex items-center gap-2 text-orange-500 font-bold text-xs mt-2"
            >
              <Plus size={16} /> Add Ingredient
            </button>
          </div>

          {/* Steps Section */}
          <div>
            <h3 className="font-black text-gray-400 uppercase text-[10px] tracking-widest mb-4">
              Cooking Steps
            </h3>
            {formData.steps.map((step, idx) => (
              <div key={idx} className="flex gap-2 mb-2">
                <span className="p-3 font-serif font-black text-orange-500">
                  {idx + 1}
                </span>
                <textarea
                  className="flex-1 p-3 rounded-xl bg-gray-50 dark:bg-gray-800 border-none text-sm"
                  value={step}
                  onChange={(e) =>
                    handleListChange(idx, e.target.value, "steps")
                  }
                  placeholder="What's the next step?"
                />
                <button
                  type="button"
                  onClick={() => removeRow(idx, "steps")}
                  className="text-red-400 p-2"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => addRow("steps")}
              className="flex items-center gap-2 text-orange-500 font-bold text-xs mt-2"
            >
              <Plus size={16} /> Add Step
            </button>
          </div>

          <button
            type="submit"
            className="w-full bg-orange-500 text-white py-5 rounded-[2rem] font-black text-lg shadow-xl flex items-center justify-center gap-3"
          >
            <Save /> Save Recipe
          </button>
        </form>
      </div>
    </div>
  );
};

export default RecipeCreator;

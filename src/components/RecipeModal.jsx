import React, { useState, useEffect } from "react";
import {
  X,
  Star,
  Bell,
  Users,
  Utensils,
  Clock,
  Volume2,
  VolumeX,
  ShoppingBasket,
  Zap,
  Plus,
} from "lucide-react";
import CookingTimer from "./CookingTimer";
import CookMode from "./CookMode"; // ✅ Added CookMode import
import { db } from "../services/db";
import { useLiveQuery } from "dexie-react-hooks";
import { categorizeIngredient } from "../utils/listGenerator";
import { getScaledAmount } from "../utils/recipeEngine";

const RecipeModal = ({ recipe, onClose, showToast }) => {
  // --- STATES ---
  const [servings, setServings] = useState(2);
  const [activeTimer, setActiveTimer] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [isInCookMode, setIsInCookMode] = useState(false); // ✅ Added Cook Mode State

  const ratings = useLiveQuery(() => db.ratings.toArray()) || [];

  useEffect(() => {
    if (recipe) {
      setServings(recipe.serves || 2);
      setCompletedSteps([]);
      setActiveTimer(false);
    }
    return () => {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    };
  }, [recipe]);

  if (!recipe) return null;

  // --- LOGIC ---
  const scaleFactor = servings / (recipe.serves || 2);
  const getRating = () =>
    ratings.find((r) => r.recipeId === recipe.id)?.score || 0;
  const saveRating = async (score) => {
    await db.ratings.put({ recipeId: recipe.id, score });
  };

  const toggleStep = (index) => {
    setCompletedSteps((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index],
    );
  };

  const handleVoiceToggle = () => {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      const utterance = new SpeechSynthesisUtterance(
        `Cooking ${recipe.name}. Steps: ${recipe.steps.join(". ")}`,
      );
      utterance.onend = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
    }
  };

  const addIngredientsToList = async () => {
    try {
      const currentItems = await db.shoppingList.toArray();
      for (const ing of recipe.ingredients) {
        const nameOnly = typeof ing === "object" ? ing.name : ing;
        const cleanName = nameOnly.toLowerCase().trim();
        if (
          !currentItems.some((item) =>
            item.ingredient.toLowerCase().includes(cleanName),
          )
        ) {
          await db.shoppingList.add({
            ingredient:
              typeof ing === "object"
                ? `${getScaledAmount(ing.amount, recipe.serves || 2, servings)} ${ing.unit} ${ing.name}`
                : ing,
            completed: false,
            category: categorizeIngredient(nameOnly),
            isManual: true,
          });
        }
      }
      showToast(`🛒 Shopping list updated!`);
    } catch (err) {
      console.error("Error updating shopping list:", err);
      showToast("Error updating list.");
    }
  };

  const addToPlan = async () => {
    try {
      await db.mealPlan.add({
        recipeId: recipe.id,
        name: recipe.name,
        image: recipe.image,
        date: new Date().toISOString().split("T")[0],
        servings: servings,
      });
      showToast(`📅 Added to your plan!`);
      onClose();
    } catch (err) {
      console.error("Error adding to meal plan:", err);
      showToast("Error adding to plan.");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-200 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white dark:bg-gray-900 w-full max-w-lg rounded-t-[2.5rem] sm:rounded-[2.5rem] max-h-[92vh] overflow-y-auto shadow-2xl relative">
        {/* Header Image */}
        <div className="relative h-64">
          <img
            src={recipe.image}
            className="w-full h-full object-cover"
            alt=""
          />
          <button
            onClick={onClose}
            className="absolute top-6 right-6 bg-white dark:bg-gray-800 p-2.5 rounded-full shadow-xl hover:bg-orange-500 hover:text-white transition-all"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-8">
          <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-6 font-serif">
            {recipe.name}
          </h2>

          {/* Rating & Voice */}
          <div className="flex justify-between items-center mb-8">
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <button key={s} onClick={() => saveRating(s)}>
                  <Star
                    size={20}
                    className={
                      s <= getRating()
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300 dark:text-gray-700"
                    }
                  />
                </button>
              ))}
            </div>
            <button
              onClick={handleVoiceToggle}
              className={`flex items-center gap-2 px-4 py-2 rounded-2xl font-black text-[10px] uppercase transition-all shadow-md ${isSpeaking ? "bg-red-500 text-white animate-pulse" : "bg-orange-500 text-white"}`}
            >
              {isSpeaking ? <VolumeX size={14} /> : <Volume2 size={14} />}{" "}
              Listen
            </button>
          </div>

          {/* Portion Scaler */}
          <div className="bg-gray-50 dark:bg-gray-800/50 p-5 rounded-4xl border border-gray-100 dark:border-gray-800 mb-8 shadow-inner">
            <div className="flex justify-between items-center mb-4">
              <span className="text-sm font-black uppercase text-gray-400 tracking-widest text-[10px]">
                Servings
              </span>
              <span className="text-orange-600 font-serif font-black text-xl">
                {servings} people
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              value={servings}
              onChange={(e) => setServings(parseInt(e.target.value))}
              className="w-full h-2 accent-orange-500 cursor-pointer"
            />
          </div>

          {/* Nutrition Stats */}
          <div className="grid grid-cols-4 gap-2 mb-10 text-center">
            {[
              { l: "Cal", v: recipe.nutrition?.calories },
              { l: "Prot", v: recipe.nutrition?.protein, u: "g" },
              { l: "Carb", v: recipe.nutrition?.carbs, u: "g" },
              { l: "Fat", v: recipe.nutrition?.fat, u: "g" },
            ].map((n) => (
              <div
                key={n.l}
                className="bg-gray-50 dark:bg-gray-800 p-2 rounded-2xl border border-gray-100 dark:border-gray-800"
              >
                <div className="text-sm font-black text-orange-600 font-serif">
                  {Math.round((n.v || 0) * scaleFactor)}
                  {n.u || ""}
                </div>
                <div className="text-[8px] font-bold text-gray-400 uppercase tracking-tighter">
                  {n.l}
                </div>
              </div>
            ))}
          </div>

          {/* ✅ RESTORED TIMER Row */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex gap-3 text-[10px] font-bold uppercase tracking-widest">
              <span className="text-orange-600 bg-orange-50 dark:bg-orange-950/40 px-3 py-1.5 rounded-xl">
                ⏱ {recipe.time}m
              </span>
              <span className="text-gray-500 bg-gray-100 dark:bg-gray-800 px-3 py-1.5 rounded-xl">
                {recipe.diet}
              </span>
            </div>
            <button
              onClick={() => setActiveTimer(!activeTimer)}
              className={`flex items-center gap-2 text-[10px] font-black uppercase px-3 py-1.5 rounded-xl transition-all ${activeTimer ? "bg-orange-500 text-white shadow-lg" : "bg-gray-100 dark:bg-gray-800 text-gray-400"}`}
            >
              <Bell size={14} /> {activeTimer ? "Hide Timer" : "Set Timer"}
            </button>
          </div>

          {activeTimer && (
            <div className="mb-10 animate-in zoom-in-95 duration-300">
              <CookingTimer minutes={recipe.time} title={recipe.name} />
            </div>
          )}

          {/* Ingredients */}
          <h3 className="font-black dark:text-white mb-4 text-xl flex items-center gap-2">
            <Utensils size={20} className="text-orange-500" /> Ingredients
          </h3>
          <ul className="space-y-2 mb-10">
            {recipe.ingredients.map((ing, idx) => (
              <li
                key={idx}
                className="text-gray-600 dark:text-gray-300 font-medium p-3 bg-gray-50 dark:bg-gray-800/30 rounded-xl flex justify-between italic font-serif text-sm"
              >
                <span>{typeof ing === "object" ? ing.name : ing}</span>
                {typeof ing === "object" && (
                  <span className="text-orange-400 font-black text-[10px] bg-orange-50 dark:bg-orange-950/40 px-2 py-0.5 rounded-md">
                    {getScaledAmount(ing.amount, recipe.serves || 2, servings)}{" "}
                    {ing.unit}
                  </span>
                )}
              </li>
            ))}
          </ul>

          {/* Steps with Progress */}
          <div className="flex justify-between items-end mb-4">
            <h3 className="font-black dark:text-white text-xl">
              Cooking Steps
            </h3>
            <span className="text-[10px] font-black text-orange-500 uppercase">
              {completedSteps.length}/{recipe.steps.length} Done
            </span>
          </div>
          <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full mb-6 overflow-hidden">
            <div
              className="h-full bg-orange-500 transition-all duration-500"
              style={{
                width: `${(completedSteps.length / recipe.steps.length) * 100}%`,
              }}
            />
          </div>

          {/* Interactive Steps List */}
          <div className="space-y-4 mb-10">
            {recipe.steps.map((s, i) => (
              <div
                key={i}
                onClick={() => toggleStep(i)}
                className={`flex gap-5 p-4 rounded-3xl transition-all cursor-pointer border ${completedSteps.includes(i) ? "opacity-40 bg-gray-50 dark:bg-gray-800 border-transparent scale-[0.98]" : "bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 shadow-sm active:scale-95"}`}
              >
                <span
                  className={`shrink-0 w-8 h-8 rounded-2xl flex items-center justify-center text-sm font-black ${completedSteps.includes(i) ? "bg-gray-200" : "bg-orange-500 text-white"}`}
                >
                  {i + 1}
                </span>
                <p
                  className={`text-sm leading-relaxed font-medium transition-all ${completedSteps.includes(i) ? "line-through text-gray-400" : "dark:text-gray-300"}`}
                >
                  {s}
                </p>
              </div>
            ))}
          </div>

          {/* ✅ NEW: START COOK MODE BUTTON */}
          <button
            onClick={() => setIsInCookMode(true)}
            className="w-full bg-orange-50 dark:bg-orange-950/30 text-orange-600 py-4 rounded-4xl font-black mb-4 border-2 border-orange-100 dark:border-orange-900 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            🔥 Start Focus Cooking Mode
          </button>

          {/* Footer with Planner and Shopping List Buttons */}
          <div className="flex gap-3">
            <button
              onClick={addToPlan}
              className="flex-1 bg-orange-500 text-white py-5 rounded-4xl font-black flex items-center justify-center gap-2 shadow-xl active:scale-95 transition-all shadow-orange-200 dark:shadow-none"
            >
              <Plus size={20} /> Add to Plan
            </button>
            <button
              onClick={addIngredientsToList}
              className="flex-1 bg-gray-900 dark:bg-gray-800 text-white py-5 rounded-4xl font-black flex items-center justify-center gap-2 shadow-xl active:scale-95 transition-all"
            >
              <ShoppingBasket size={20} /> Buy Items
            </button>
          </div>
        </div>

        {/* ✅ LAUNCH COOK MODE OVERLAY */}
        {isInCookMode && (
          <CookMode
            recipe={recipe}
            onClose={() => setIsInCookMode(false)}
            showToast={showToast}
          />
        )}
      </div>
    </div>
  );
};

export default RecipeModal;

import React, { useState, useMemo, useEffect } from "react";
import recipes from "../data/recipes.json";
import { calculateMatch, getScaledAmount } from "../utils/recipeEngine";
import { db } from "../services/db";
import { useLiveQuery } from "dexie-react-hooks";
import { useApp } from "../context/AppContext";
import { categorizeIngredient } from "../utils/listGenerator";
import {
  Search,
  Utensils,
  Clock,
  Plus,
  X,
  Heart,
  Star,
  Bell,
  Users,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  ShoppingBasket,
  Zap,
} from "lucide-react";
import CookingTimer from "../components/CookingTimer";
import RecipeCreator from "../components/RecipeCreator";

const Discover = () => {
  const { showToast, dietFilter, setDietFilter } = useApp();
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [inventory, setInventory] = useState("");
  const [activeTimer, setActiveTimer] = useState(false);
  const [servings, setServings] = useState(2);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [completedSteps, setCompletedSteps] = useState([]);

  const categories = [
    "All",
    "Breakfast",
    "Lunch",
    "Dinner",
    "Local",
    "Intercontinental",
  ];

  const customRecipes = useLiveQuery(() => db.customRecipes.toArray()) || [];
  const favorites = useLiveQuery(() => db.favorites.toArray()) || [];
  const ratings = useLiveQuery(() => db.ratings.toArray()) || [];
  const pantryItems = useLiveQuery(() => db.pantry.toArray()) || [];

  useEffect(() => {
    if (selectedRecipe) {
      setServings(selectedRecipe.serves || 2);
      setCompletedSteps([]);
    }
    return () => {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    };
  }, [selectedRecipe]);

  const scaleFactor = servings / (selectedRecipe?.serves || 2);

  const toggleStep = (index) => {
    setCompletedSteps((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index],
    );
  };

  // ✅ UPDATED: addRecipeToList now includes 'isManual: true'
  // This prevents the Shopping List 'Sync' from removing these items.
  const addRecipeToList = async (recipe) => {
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
            isManual: true, // ✅ CRITICAL: Sync Protection Flag
          });
        }
      }
      showToast(`🛒 Ingredients added for ${servings} people!`);
    } catch (err) {
      console.error(err);
      showToast("Error updating list.");
    }
  };

  const startVoiceSearch = () => {
    if (!navigator.onLine) {
      showToast("Voice search requires internet.");
      return;
    }
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showToast("Voice search not supported.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInventory(transcript.replace(/\band\b/g, ",").replace(/\./g, ""));
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const handleVoiceToggle = () => {
    if (!("speechSynthesis" in window)) {
      showToast("Voice not supported on this browser.");
      return;
    }
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      const utterance = new SpeechSynthesisUtterance(
        `Cooking ${selectedRecipe.name}. Steps: ${selectedRecipe.steps.join(". ")}`,
      );
      utterance.onend = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
    }
  };

  const isFavorite = (recipeId) =>
    favorites.some((fav) => fav.recipeId === recipeId);
  const getRating = (id) => ratings.find((r) => r.recipeId === id)?.score || 0;
  const saveRating = async (recipeId, score) => {
    await db.ratings.put({ recipeId, score });
  };

  const toggleFavorite = async (e, recipeId) => {
    e.stopPropagation();
    isFavorite(recipeId)
      ? await db.favorites.delete(recipeId)
      : await db.favorites.add({ recipeId });
  };

  const addToPlan = async (recipe) => {
    try {
      await db.mealPlan.add({
        recipeId: recipe.id,
        name: recipe.name,
        image: recipe.image,
        date: new Date().toISOString().split("T")[0],
        servings: servings,
      });
      showToast(`Added ${recipe.name} for ${servings} people to plan!`);
    } catch (err) {
      console.error(err);
    }
  };

  const matchedRecipes = useMemo(() => {
    const all = [...recipes, ...customRecipes];
    const searchIngs = inventory
      .split(",")
      .map((i) => i.trim())
      .filter((i) => i !== "");
    const pantryNames = pantryItems.map((i) => i.name.toLowerCase().trim());
    const combinedInventory = [...new Set([...searchIngs, ...pantryNames])];

    let filtered =
      dietFilter === "All"
        ? all
        : all.filter(
            (r) =>
              r.category === dietFilter ||
              (r.origin && r.origin.toLowerCase() === dietFilter.toLowerCase()),
          );

    if (combinedInventory.length === 0)
      return filtered.map((r) => ({ ...r, match: 0 }));

    return filtered
      .map((recipe) => ({
        ...recipe,
        match: calculateMatch(combinedInventory, recipe.ingredients),
      }))
      .filter((r) => r.match > 0)
      .sort((a, b) => b.match - a.match);
  }, [inventory, dietFilter, customRecipes, pantryItems]);

  return (
    <div className="p-4 max-w-md mx-auto pb-24 text-left transition-colors dark:bg-gray-950 min-h-screen">
      <header className="mb-6 flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-extrabold dark:text-white font-serif">
            Discover
          </h1>
          <p className="text-gray-500 text-sm">
            Match ingredients with recipes
          </p>
        </div>
        <button
          onClick={() => setIsCreating(true)}
          className="bg-orange-500 text-white p-3 rounded-2xl shadow-lg active:scale-90 transition-all"
        >
          <Plus size={24} />
        </button>
      </header>

      {isCreating && <RecipeCreator onClose={() => setIsCreating(false)} />}

      <div className="relative mb-6 group">
        <input
          type="text"
          className="w-full p-4 pr-24 rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 dark:text-white shadow-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all"
          placeholder="e.g. Chicken, Garlic..."
          value={inventory}
          onChange={(e) => setInventory(e.target.value)}
        />
        <div className="absolute right-2 top-2 flex gap-1">
          <button
            onClick={startVoiceSearch}
            className={`p-2.5 rounded-xl transition-all ${isListening ? "bg-red-500 text-white animate-pulse" : "bg-gray-100 dark:bg-gray-800 text-gray-400"}`}
          >
            <MicOff size={20} />
          </button>
          <div className="bg-orange-500 p-2.5 rounded-xl text-white">
            <Search size={20} />
          </div>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-6 no-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setDietFilter(cat)}
            className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all whitespace-nowrap ${dietFilter === cat ? "bg-orange-500 text-white border-orange-500 shadow-lg" : "bg-white dark:bg-gray-900 text-gray-400 border-gray-100 dark:border-gray-800"}`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="space-y-6">
        {matchedRecipes.length > 0 ? (
          matchedRecipes.map((recipe) => (
            <div
              key={recipe.id}
              onClick={() => setSelectedRecipe(recipe)}
              className="bg-white dark:bg-gray-900 rounded-[2.5rem] shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden active:scale-[0.98] transition-transform cursor-pointer relative flex flex-col"
            >
              <div className="relative h-52 w-full">
                <img
                  src={recipe.image}
                  alt={recipe.name}
                  className="w-full h-full object-cover"
                />
                {recipe.isCustom && (
                  <div className="absolute top-4 left-16 bg-blue-500 text-white px-3 py-1 rounded-full text-[8px] font-black uppercase shadow-lg">
                    Personal
                  </div>
                )}
                <button
                  onClick={(e) => toggleFavorite(e, recipe.id)}
                  className="absolute top-4 left-4 p-2.5 rounded-2xl bg-white/90 dark:bg-gray-800/90 backdrop-blur-md shadow-lg active:scale-75"
                >
                  <Heart
                    size={20}
                    className={
                      isFavorite(recipe.id)
                        ? "text-red-500 fill-red-500"
                        : "text-gray-400"
                    }
                  />
                </button>
                <div className="absolute top-4 right-4 bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-md font-black text-[10px] text-orange-600 uppercase">
                  {recipe.match}% Match
                </div>
              </div>
              <div className="p-5">
                <h3 className="font-bold text-gray-800 dark:text-white text-xl mb-2 leading-tight font-serif">
                  {recipe.name}
                </h3>
                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center gap-4 text-xs text-gray-500 font-bold">
                    <span className="flex items-center gap-1.5">
                      <Clock size={16} className="text-orange-400" />{" "}
                      {recipe.time}m
                    </span>
                    <span className="bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full uppercase tracking-tighter text-[9px]">
                      {recipe.diet}
                    </span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      addToPlan(recipe);
                    }}
                    className="bg-orange-500 text-white p-2.5 rounded-2xl shadow-lg"
                  >
                    <Plus size={22} />
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-20 opacity-50">
            <Utensils size={48} className="mx-auto mb-4" />
            <p className="font-serif italic text-lg text-gray-400">
              No matches found.
            </p>
          </div>
        )}
      </div>

      {selectedRecipe && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-100 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white dark:bg-gray-900 w-full max-w-lg rounded-t-[2.5rem] sm:rounded-[2.5rem] max-h-[92vh] overflow-y-auto shadow-2xl animate-in slide-in-from-bottom-10 duration-500">
            <div className="relative h-72">
              <img
                src={selectedRecipe.image}
                className="w-full h-full object-cover"
                alt=""
              />
              <button
                onClick={() => {
                  setSelectedRecipe(null);
                  setActiveTimer(false);
                }}
                className="absolute top-6 right-6 bg-white dark:bg-gray-800 text-gray-900 dark:text-white p-2.5 rounded-full shadow-xl hover:bg-orange-500 hover:text-white transition-all"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-8">
              <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-2 leading-tight font-serif">
                {selectedRecipe.name}
              </h2>
              <div className="flex justify-between items-center mb-6">
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => saveRating(selectedRecipe.id, star)}
                      className="transition-transform active:scale-125"
                    >
                      <Star
                        size={20}
                        className={
                          star <= getRating(selectedRecipe.id)
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-gray-300 dark:text-gray-700"
                        }
                      />
                    </button>
                  ))}
                </div>
                <button
                  onClick={handleVoiceToggle}
                  className={`flex items-center gap-2 px-4 py-2 rounded-2xl font-black text-[10px] uppercase transition-all ${isSpeaking ? "bg-red-500 text-white animate-pulse" : "bg-orange-500 text-white"}`}
                >
                  {isSpeaking ? (
                    <>
                      <VolumeX size={14} /> Stop
                    </>
                  ) : (
                    <>
                      <Volume2 size={14} /> Listen
                    </>
                  )}
                </button>
              </div>

              <div className="bg-gray-50 dark:bg-gray-800/50 p-5 rounded-4xl border border-gray-100 dark:border-gray-800 mb-8">
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center gap-2">
                    <Users size={18} className="text-orange-500" />
                    <span className="text-sm font-black uppercase text-gray-500">
                      Servings
                    </span>
                  </div>
                  <span className="text-orange-600 font-black font-serif text-xl">
                    {servings} people
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={servings}
                  onChange={(e) => setServings(parseInt(e.target.value))}
                  className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-orange-500 transition-all"
                />
              </div>

              <div className="grid grid-cols-4 gap-2 mb-8 text-center">
                {[
                  { l: "Cal", v: selectedRecipe.nutrition?.calories || 0 },
                  {
                    l: "Prot",
                    v: selectedRecipe.nutrition?.protein || 0,
                    u: "g",
                  },
                  {
                    l: "Carb",
                    v: selectedRecipe.nutrition?.carbs || 0,
                    u: "g",
                  },
                  { l: "Fat", v: selectedRecipe.nutrition?.fat || 0, u: "g" },
                ].map((n) => (
                  <div
                    key={n.l}
                    className="bg-gray-50 dark:bg-gray-800 p-2 rounded-2xl border border-gray-100 dark:border-gray-800"
                  >
                    <div className="text-sm font-black text-orange-600 font-serif">
                      {Math.round(n.v * scaleFactor)}
                      {n.u || ""}
                    </div>
                    <div className="text-[8px] font-bold text-gray-400 uppercase tracking-tighter">
                      {n.l}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between mb-8">
                <div className="flex gap-3">
                  <span className="text-orange-600 font-bold text-xs bg-orange-50 dark:bg-orange-900/20 px-3 py-1.5 rounded-xl">
                    ⏱ {selectedRecipe.time}m
                  </span>
                  <span className="text-gray-600 dark:text-gray-400 text-xs font-bold bg-gray-100 dark:bg-gray-800 px-3 py-1.5 rounded-xl uppercase">
                    {selectedRecipe.diet}
                  </span>
                </div>
                <button
                  onClick={() => setActiveTimer(!activeTimer)}
                  className={`flex items-center gap-2 text-[10px] font-black uppercase px-3 py-1.5 rounded-xl transition-all ${activeTimer ? "bg-orange-500 text-white" : "text-gray-400 bg-gray-50 dark:bg-gray-800"}`}
                >
                  <Bell size={14} /> {activeTimer ? "Hide Timer" : "Set Timer"}
                </button>
              </div>

              {activeTimer && (
                <div className="mb-8">
                  <CookingTimer
                    minutes={selectedRecipe.time}
                    title={selectedRecipe.name}
                  />
                </div>
              )}

              <h3 className="font-black text-gray-900 dark:text-white mb-4 text-xl flex items-center gap-2">
                <Utensils size={20} className="text-orange-500" /> Ingredients
              </h3>
              <ul className="grid grid-cols-1 gap-2 mb-8">
                {selectedRecipe.ingredients.map((ing, idx) => (
                  <li
                    key={idx}
                    className="text-gray-700 dark:text-gray-300 font-medium bg-gray-50 dark:bg-gray-800/50 p-3 rounded-xl border border-gray-100 flex items-center justify-between font-serif italic text-sm"
                  >
                    <span>{typeof ing === "object" ? ing.name : ing}</span>
                    {typeof ing === "object" && (
                      <span className="text-orange-400 font-black text-[10px] bg-orange-50 dark:bg-orange-950/40 px-2 py-0.5 rounded-md">
                        {getScaledAmount(
                          ing.amount,
                          selectedRecipe.serves || 2,
                          servings,
                        )}{" "}
                        {ing.unit}
                      </span>
                    )}
                  </li>
                ))}
              </ul>

              {selectedRecipe.substitutions && (
                <div className="mb-8 p-5 bg-blue-50 dark:bg-blue-900/20 rounded-4xl border border-blue-100 dark:border-blue-800">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-blue-600 mb-3 flex items-center gap-2">
                    <Zap size={14} /> Smart Swaps
                  </h4>
                  <div className="space-y-2">
                    {Object.entries(selectedRecipe.substitutions).map(
                      ([original, swap]) => (
                        <p
                          key={original}
                          className="text-xs text-blue-800 dark:text-blue-300 font-medium flex justify-between"
                        >
                          <span className="opacity-60 italic">
                            Missing {original}?
                          </span>
                          <span>
                            Try{" "}
                            <span className="font-bold underline">{swap}</span>
                          </span>
                        </p>
                      ),
                    )}
                  </div>
                </div>
              )}

              <div className="flex justify-between items-end mb-4">
                <h3 className="font-black dark:text-white text-xl">Steps</h3>
                <span className="text-[10px] font-black text-orange-500 uppercase">
                  {completedSteps.length}/{selectedRecipe.steps.length} Done
                </span>
              </div>
              <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full mb-6 overflow-hidden">
                <div
                  className="h-full bg-orange-500 transition-all duration-500"
                  style={{
                    width: `${(completedSteps.length / selectedRecipe.steps.length) * 100}%`,
                  }}
                />
              </div>
              <div className="space-y-4 mb-10">
                {selectedRecipe.steps.map((step, idx) => {
                  const isDone = completedSteps.includes(idx);
                  return (
                    <div
                      key={idx}
                      onClick={() => toggleStep(idx)}
                      className={`flex gap-5 p-4 rounded-3xl transition-all cursor-pointer border ${isDone ? "opacity-40 bg-gray-50 dark:bg-gray-800" : "bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 shadow-sm"}`}
                    >
                      <span
                        className={`shrink-0 w-8 h-8 rounded-2xl flex items-center justify-center text-sm font-black ${isDone ? "bg-gray-200" : "bg-orange-500 text-white"}`}
                      >
                        {idx + 1}
                      </span>
                      <p
                        className={`text-sm leading-relaxed font-medium pt-1 ${isDone ? "line-through text-gray-400" : "dark:text-gray-300"}`}
                      >
                        {step}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="flex gap-3 mt-10">
                <button
                  onClick={() => {
                    addToPlan(selectedRecipe);
                    setSelectedRecipe(null);
                  }}
                  className="flex-1 bg-orange-500 text-white py-5 rounded-4xl font-black text-lg shadow-xl shadow-orange-200 dark:shadow-none active:scale-95 transition-transform"
                >
                  Plan Meal
                </button>
                <button
                  onClick={() => addRecipeToList(selectedRecipe)}
                  className="w-20 bg-gray-100 dark:bg-gray-800 text-gray-600 py-5 rounded-4xl flex items-center justify-center shadow-lg active:scale-90 transition-all border border-gray-200 dark:border-gray-700"
                >
                  <ShoppingBasket size={24} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Discover;

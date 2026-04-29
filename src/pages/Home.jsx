import React, { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../services/db";
import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import recipes from "../data/recipes.json";
import RecipeModal from "../components/RecipeModal";
import {
  ChevronRight,
  UtensilsCrossed,
  ListChecks,
  Heart,
  Moon,
  Sun,
  Zap,
  Download,
  Trash2,
} from "lucide-react";

const Home = () => {
  const { theme, toggleTheme, showToast } = useApp();
  // --- STATES ---
  const [luckyRecipe, setLuckyRecipe] = useState(null);

  // --- DATABASE QUERIES ---
  const nextMeal = useLiveQuery(() => db.mealPlan.toCollection().last());
  const listCount = useLiveQuery(() => db.shoppingList.count());
  const favCount = useLiveQuery(() => db.favorites.count());
  const mealPlan = useLiveQuery(() => db.mealPlan.toArray()) || [];
  const customRecipes = useLiveQuery(() => db.customRecipes.toArray()) || [];

  // --- ✅ NEW: TODAY'S NUTRITION LOGIC ---
  const dailyGoal = 2000;
  const todayDate = new Date().toISOString().split("T")[0];

  const todayMeals = mealPlan.filter((m) => m.date === todayDate);
  const todayCals = todayMeals.reduce((sum, item) => {
    const all = [...recipes, ...customRecipes];
    const recipe = all.find((r) => String(r.id) === String(item.recipeId));
    return sum + (recipe?.nutrition?.calories || 0);
  }, 0);

  const progressPercentage = Math.min((todayCals / dailyGoal) * 100, 100);

  // --- LOGIC: WEEKLY CALORIES ---
  const totalCals = mealPlan.reduce((sum, item) => {
    const allRecipes = [...recipes, ...customRecipes];
    const recipe = allRecipes.find(
      (r) => String(r.id) === String(item.recipeId),
    );
    return sum + (recipe?.nutrition?.calories || 0);
  }, 0);

  // --- LOGIC: FUNCTIONS ---
  const pickRandomMeal = () => {
    const all = [...recipes, ...customRecipes];
    if (all.length === 0) {
      showToast("No recipes found!");
      return;
    }
    const random = all[Math.floor(Math.random() * all.length)];
    setLuckyRecipe(random);
  };

  const exportData = async () => {
    const data = {
      mealPlan,
      shoppingList: await db.shoppingList.toArray(),
      favorites: await db.favorites.toArray(),
      customRecipes,
      exportedAt: new Date(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `nomad-kitchen-backup.json`;
    link.click();
    showToast("Backup exported!");
  };

  const resetApp = async () => {
    if (confirm("Reset everything?")) {
      await db.delete();
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="p-6 max-w-md mx-auto pb-32 text-left min-h-screen transition-colors duration-300 dark:bg-gray-950">
      <header className="mb-8 mt-4 flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white leading-tight font-serif">
            Hello, Chef! 👋
          </h1>
          <p className="text-gray-500 dark:text-gray-400 font-medium text-sm">
            What's on your mind today?
          </p>
        </div>
        <button
          onClick={toggleTheme}
          className="p-3 rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-sm active:scale-90 transition-all"
        >
          {theme === "light" ? (
            <Moon size={20} className="text-gray-600" />
          ) : (
            <Sun size={20} className="text-yellow-400" />
          )}
        </button>
      </header>

      {/* Next Meal Card */}
      <div className="bg-orange-500 rounded-[2.5rem] p-8 text-white mb-6 shadow-2xl shadow-orange-200 dark:shadow-none relative overflow-hidden group">
        <div className="relative z-10">
          <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80 bg-white/20 px-3 py-1 rounded-full">
            Coming up next
          </span>
          {nextMeal ? (
            <>
              <h2 className="text-3xl font-black mt-4 mb-6 leading-tight font-serif">
                {nextMeal.name}
              </h2>
              <Link
                to="/planner"
                className="bg-white text-orange-600 px-6 py-3 rounded-2xl text-sm font-black flex items-center w-fit gap-2 shadow-lg active:scale-95 transition-transform"
              >
                View Plan <ChevronRight size={18} />
              </Link>
            </>
          ) : (
            <h2 className="text-3xl font-black mt-4 mb-6 font-serif">
              No meals planned
            </h2>
          )}
        </div>
        <UtensilsCrossed className="absolute -bottom-6 -right-6 text-white/10 w-44 h-44 rotate-12" />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-5 mb-10">
        {/* --- ✅ NEW: TODAY'S NUTRITION PROGRESS CARD --- */}
        <div className="col-span-2 bg-white dark:bg-gray-800 p-6 rounded-4xl border border-gray-100 dark:border-gray-800 shadow-sm">
          <div className="flex justify-between items-end mb-4">
            <div>
              <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">
                Today's Nutrition
              </p>
              <h2 className="text-2xl font-black text-gray-900 dark:text-white font-serif">
                {todayCals}{" "}
                <span className="text-xs font-medium text-gray-400 italic">
                  / {dailyGoal} kcal
                </span>
              </h2>
            </div>
            <div className="text-right">
              <span className="text-xl font-black text-orange-500 font-serif">
                {Math.round(progressPercentage)}%
              </span>
            </div>
          </div>

          <div className="w-full h-2.5 bg-gray-100 dark:bg-gray-900 rounded-full overflow-hidden">
            <div
              className="h-full bg-orange-500 transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(249,115,22,0.5)]"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>

        <Link
          to="/list"
          className="bg-white dark:bg-gray-800 p-6 rounded-4xl border border-gray-100 dark:border-gray-800 shadow-sm active:scale-95 transition-all"
        >
          <div className="bg-blue-50 dark:bg-blue-900/30 text-blue-600 p-3 rounded-2xl w-fit mb-4">
            <ListChecks size={28} />
          </div>
          <div className="text-3xl font-black text-gray-900 dark:text-white">
            {listCount || 0}
          </div>
          <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
            To Buy
          </div>
        </Link>

        <Link
          to="/favorites"
          className="bg-white dark:bg-gray-800 p-6 rounded-4xl border border-gray-100 dark:border-gray-800 shadow-sm active:scale-95 transition-all"
        >
          <div className="bg-red-50 dark:bg-red-900/30 text-red-500 p-3 rounded-2xl w-fit mb-4">
            <Heart size={28} fill="currentColor" />
          </div>
          <div className="text-3xl font-black text-gray-900 dark:text-white">
            {favCount || 0}
          </div>
          <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
            Saved
          </div>
        </Link>

        <div className="col-span-2 bg-white dark:bg-gray-800 p-6 rounded-4xl border border-gray-100 dark:border-gray-800 shadow-sm flex items-center justify-between">
          <div>
            <div className="bg-orange-50 dark:bg-orange-900/30 text-orange-600 p-3 rounded-2xl w-fit mb-4">
              <Zap size={28} />
            </div>
            <div className="text-3xl font-black text-gray-900 dark:text-white font-serif">
              {totalCals.toLocaleString()}
            </div>
            <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
              Weekly Kcal
            </div>
          </div>
          <span className="text-xs font-bold text-orange-500 bg-orange-50 px-3 py-1 rounded-full uppercase">
            Total
          </span>
        </div>
      </div>

      <div className="mt-10 flex justify-between items-center mb-5">
        <h3 className="font-black text-gray-900 dark:text-white text-xl font-serif">
          Explore
        </h3>
        <button
          onClick={pickRandomMeal}
          className="text-[10px] font-black uppercase tracking-widest text-orange-500 bg-orange-50 dark:bg-orange-950/40 px-3 py-1.5 rounded-xl border border-orange-100 dark:border-orange-800 active:scale-90"
        >
          🎲 Feeling Lucky?
        </button>
      </div>

      <Link
        to="/discover"
        className="flex items-center justify-between bg-white dark:bg-gray-800 p-5 rounded-3xl border border-gray-100 dark:border-gray-800 mb-10 active:bg-orange-50"
      >
        <div className="flex items-center gap-4">
          <div className="bg-orange-100 dark:bg-orange-900/30 p-2 rounded-xl">
            <UtensilsCrossed size={20} className="text-orange-500" />
          </div>
          <span className="font-bold text-gray-700 dark:text-gray-200 font-serif text-lg">
            Find by Ingredients
          </span>
        </div>
        <ChevronRight className="text-gray-300" />
      </Link>

      {/* App Settings */}
      <div className="mt-12 border-t border-gray-100 dark:border-gray-800 pt-8 grid grid-cols-2 gap-4">
        <button
          onClick={exportData}
          className="flex flex-col items-center p-6 bg-gray-50 dark:bg-gray-900 rounded-3xl active:scale-95"
        >
          <Download size={24} className="text-blue-500 mb-2" />
          <span className="text-[10px] font-black uppercase text-gray-400">
            Export
          </span>
        </button>
        <button
          onClick={resetApp}
          className="flex flex-col items-center p-6 bg-red-50 dark:bg-red-900/10 rounded-3xl active:scale-95"
        >
          <Trash2 size={24} className="text-red-500 mb-2" />
          <span className="text-[10px] font-black uppercase text-red-400">
            Reset
          </span>
        </button>
      </div>

      {luckyRecipe && (
        <RecipeModal
          recipe={luckyRecipe}
          onClose={() => setLuckyRecipe(null)}
          showToast={showToast}
        />
      )}
    </div>
  );
};

export default Home;

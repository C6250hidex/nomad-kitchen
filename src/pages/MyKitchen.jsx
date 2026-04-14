import React, { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../services/db";
import { Plus, Trash2, Utensils, Package } from "lucide-react";
import { useApp } from "../context/AppContext";

const MyKitchen = () => {
  const { showToast } = useApp();
  const [newItem, setNewItem] = useState("");
  const pantryItems = useLiveQuery(() => db.pantry.toArray()) || [];

  const addItem = async (e) => {
    e.preventDefault();
    if (!newItem.trim()) return;

    const exists = pantryItems.some(
      (i) => i.name.toLowerCase() === newItem.toLowerCase().trim(),
    );
    if (exists) {
      showToast("Item already in pantry!");
      return;
    }

    await db.pantry.add({ name: newItem.toLowerCase().trim() });
    setNewItem("");
  };

  return (
    <div className="p-6 max-w-md mx-auto pb-24 text-left min-h-screen transition-colors dark:bg-gray-950">
      <header className="mb-8">
        <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight font-serif">
          My Kitchen
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          Manage items you always have in stock
        </p>
      </header>

      {/* Add Item Form */}
      <form onSubmit={addItem} className="relative mb-8">
        <input
          type="text"
          className="w-full p-4 pr-14 rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-800 dark:text-white shadow-xl focus:ring-2 focus:ring-orange-500 outline-none"
          placeholder="e.g. Olive Oil, Salt, Flour..."
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
        />
        <button
          type="submit"
          className="absolute right-2 top-2 bg-orange-500 text-white p-2.5 rounded-xl"
        >
          <Plus size={20} />
        </button>
      </form>

      {/* Pantry List */}
      <div className="grid grid-cols-2 gap-3">
        {pantryItems.length === 0 ? (
          <div className="col-span-2 text-center py-20 opacity-30">
            <Package size={48} className="mx-auto mb-4" />
            <p className="font-bold">Your pantry is empty</p>
          </div>
        ) : (
          pantryItems.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between bg-white dark:bg-gray-800 p-4 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm"
            >
              <span className="font-bold text-gray-700 dark:text-gray-200 capitalize text-sm">
                {item.name}
              </span>
              <button
                onClick={() => db.pantry.delete(item.id)}
                className="text-red-400 p-1 active:scale-75 transition-all"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default MyKitchen;

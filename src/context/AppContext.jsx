import React, { createContext, useContext, useState, useEffect } from "react";

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");
  const [dietFilter, setDietFilter] = useState("All");

  // --- ADD TOAST STATE HERE ---
  const [toast, setToast] = useState(null);
  const showToast = (msg) => setToast(msg);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(theme);
    root.style.colorScheme = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === "light" ? "dark" : "light"));

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        dietFilter,
        setDietFilter,
        toast,
        showToast,
        setToast, // Export these
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);

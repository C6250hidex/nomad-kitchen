import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AppProvider, useApp } from "./context/AppContext";
import Home from "./pages/Home";
import Discover from "./pages/Discover";
import Planner from "./pages/Planner";
import ShoppingList from "./pages/ShoppingList";
import Favorites from "./pages/Favorites";
import MyKitchen from "./pages/MyKitchen";
import BottomNav from "./components/BottomNav";
import OfflineBanner from "./components/OfflineBanner";
import Onboarding from "./components/Onboarding";
import Toast from "./components/Toast";
import { useState, useEffect } from "react";

const AppContent = () => {
  const { toast, setToast } = useApp();
  const [showOnboarding, setShowOnboarding] = useState(() => {
    const hasOnboarded = localStorage.getItem("nomad_onboarded");
    return !hasOnboarded;
  });

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  const completeOnboarding = () => {
    localStorage.setItem("nomad_onboarded", "true");
    setShowOnboarding(false);
  };

  return (
    /* 
       ✅ SENIOR FIX: RESPONSIVE LAYOUT WRAPPER 
       pb-24: Bottom padding for mobile (BottomNav height)
       sm:pb-0: Removes bottom padding on desktop
       sm:pl-20: Adds left padding on desktop (Sidebar width)
    */
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pb-24 sm:pb-0 sm:pl-20 transition-all duration-300">
      {/* 1. Overlays (Onboarding & Toast) */}
      {showOnboarding && <Onboarding onComplete={completeOnboarding} />}
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}

      <OfflineBanner />

      {/* 2. Page Content */}
      <main className="max-w-7xl mx-auto">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/discover" element={<Discover />} />
          <Route path="/planner" element={<Planner />} />
          <Route path="/list" element={<ShoppingList />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/kitchen" element={<MyKitchen />} />
        </Routes>
      </main>

      {/* 3. Navigation */}
      {!showOnboarding && <BottomNav />}
    </div>
  );
};

function App() {
  return (
    <AppProvider>
      <Router>
        <AppContent />
      </Router>
    </AppProvider>
  );
}

export default App;

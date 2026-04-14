import React from "react";
import {
  Home,
  Search,
  Calendar,
  ShoppingBag,
  Heart,
  Package,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const BottomNav = () => {
  const { pathname } = useLocation();

  const navItems = [
    { icon: Home, path: "/", label: "Home" },
    { icon: Search, path: "/discover", label: "Find" },
    { icon: Calendar, path: "/planner", label: "Plan" },
    { icon: ShoppingBag, path: "/list", label: "Grocery" },
    { icon: Heart, path: "/favorites", label: "Saved" },
    { icon: Package, path: "/kitchen", label: "Kitchen" },
  ];

  return (
    <nav
      className="
      /* 📱 MOBILE: Bottom Bar */
      fixed bottom-0 left-0 right-0 z-[50]
      flex justify-around items-center
      p-2 pb-8 
      bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl 
      border-t border-gray-100 dark:border-gray-800
      
      /* 💻 DESKTOP: Left Sidebar */
      sm:top-0 sm:left-0 sm:bottom-0 
      sm:right-auto sm:w-20 sm:h-full 
      sm:flex-col sm:justify-center sm:gap-4
      sm:border-t-0 sm:border-r sm:px-2 sm:pb-0
      transition-all duration-300
    "
    >
      {navItems.map(({ icon: Icon, path, label }) => {
        const isActive = pathname === path;
        return (
          <Link
            key={path}
            to={path}
            className={`
              relative flex flex-col items-center gap-1 p-2 rounded-2xl transition-all 
              ${
                isActive
                  ? "text-orange-500 scale-110 sm:bg-orange-50 dark:sm:bg-orange-950/30"
                  : "text-gray-400 hover:text-orange-400"
              }
              sm:w-full sm:py-6
            `}
          >
            <Icon
              size={20}
              fill={isActive ? "currentColor" : "none"}
              strokeWidth={isActive ? 3 : 2}
            />
            <span
              className={`text-[8px] font-black uppercase tracking-tighter transition-opacity ${
                isActive ? "opacity-100" : "opacity-60"
              }`}
            >
              {label}
            </span>

            {/* Desktop-only Active Indicator (Vertical line on the left) */}
            {isActive && (
              <div className="hidden sm:block absolute left-0 top-1/4 bottom-1/4 w-1 bg-orange-500 rounded-r-full shadow-[2px_0_10px_rgba(249,115,22,0.4)]" />
            )}
          </Link>
        );
      })}
    </nav>
  );
};

export default BottomNav;

import React, { useState, useEffect } from "react";
import { Play, Pause, RotateCcw, Bell } from "lucide-react";

const CookingTimer = ({ minutes, title }) => {
  const [seconds, setSeconds] = useState(minutes * 60);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    let interval = null;
    if (isActive && seconds > 0) {
      interval = setInterval(() => {
        setSeconds((s) => s - 1);
      }, 1000);
    } else if (seconds === 0) {
      clearInterval(interval);
      sendNotification();
      setIsActive(false);
    }
    return () => clearInterval(interval);
  }, [isActive, seconds]);

  const sendNotification = () => {
    if (Notification.permission === "granted") {
      new Notification("Nomad Kitchen: Time's Up!", {
        body: `Your ${title} is ready!`,
        icon: "/pwa-192x192.png",
        vibrate: [200, 100, 200],
      });
    } else {
      alert(`⏰ Time's up for: ${title}`);
    }
  };

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins}:${s < 10 ? "0" : ""}${s}`;
  };

  return (
    <div className="bg-gray-900 text-white p-4 rounded-3xl flex items-center justify-between shadow-xl border border-white/10 mt-4">
      <div className="flex items-center gap-3">
        <div className="bg-orange-500 p-2 rounded-xl animate-pulse">
          <Bell size={18} />
        </div>
        <div>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
            Timer
          </p>
          <p className="text-xl font-black font-mono tracking-tighter">
            {formatTime(seconds)}
          </p>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setSeconds(minutes * 60)}
          className="p-2 bg-gray-800 rounded-lg hover:bg-gray-700"
        >
          <RotateCcw size={16} />
        </button>
        <button
          onClick={() => setIsActive(!isActive)}
          className={`p-2 rounded-lg ${isActive ? "bg-red-500" : "bg-green-500"}`}
        >
          {isActive ? <Pause size={16} /> : <Play size={16} />}
        </button>
      </div>
    </div>
  );
};

export default CookingTimer;

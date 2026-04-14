import React, { useState } from "react";
import { ChefHat, WifiOff, Zap, ArrowRight } from "lucide-react";

const Onboarding = ({ onComplete }) => {
  const [step, setStep] = useState(0);

  const steps = [
    {
      title: "Welcome to Nomad Kitchen",
      desc: "Smart meal planning that works wherever you are—even without internet.",
      icon: <ChefHat size={48} className="text-white" />,
      color: "bg-orange-500",
    },
    {
      title: "Offline-First",
      desc: "All your recipes, meal plans, and grocery lists are stored safely on your device.",
      icon: <WifiOff size={48} className="text-white" />,
      color: "bg-blue-500",
    },
    {
      title: "Ingredient Match",
      desc: "Tell us what's in your fridge, and we'll tell you what you can cook instantly.",
      icon: <Zap size={48} className="text-white" />,
      color: "bg-purple-500",
    },
  ];

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      onComplete();
    }
  };

  return (
    <div
      className={`fixed inset-0 z-[300] flex flex-col items-center justify-center p-8 transition-colors duration-500 ${steps[step].color}`}
    >
      <div className="mb-8 animate-bounce">{steps[step].icon}</div>

      <h1 className="text-3xl font-black text-white text-center mb-4 tracking-tight">
        {steps[step].title}
      </h1>
      <p className="text-white/80 text-center text-lg leading-relaxed mb-12 max-w-xs">
        {steps[step].desc}
      </p>

      <div className="flex gap-2 mb-12">
        {steps.map((_, i) => (
          <div
            key={i}
            className={`h-1.5 rounded-full transition-all ${i === step ? "w-8 bg-white" : "w-2 bg-white/30"}`}
          />
        ))}
      </div>

      <button
        onClick={handleNext}
        className="w-full max-w-xs bg-white text-gray-900 py-5 rounded-[2rem] font-black text-lg shadow-xl flex items-center justify-center gap-2 active:scale-95 transition-transform"
      >
        {step === steps.length - 1 ? "Get Cooking" : "Next"}{" "}
        <ArrowRight size={20} />
      </button>
    </div>
  );
};

export default Onboarding;

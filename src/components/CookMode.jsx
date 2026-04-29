import React, { useState } from "react";
import {
  X,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  Volume2,
} from "lucide-react";

const CookMode = ({ recipe, onClose }) => {
  const [stepIndex, setStepIndex] = useState(0);

  const nextStep = () => {
    if (stepIndex < recipe.steps.length - 1) {
      setStepIndex(stepIndex + 1);
    }
  };

  const prevStep = () => {
    if (stepIndex > 0) {
      setStepIndex(stepIndex - 1);
    }
  };

  const speakStep = () => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      `Step ${stepIndex + 1}. ${recipe.steps[stepIndex]}`,
    );
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="fixed inset-0 z-300 bg-white dark:bg-gray-950 flex flex-col transition-all duration-500">
      {/* Header */}
      <header className="p-6 flex justify-between items-center border-b border-gray-100 dark:border-gray-800">
        <div>
          <p className="text-[10px] font-black uppercase text-orange-500 tracking-widest">
            Cooking Mode
          </p>
          <h2 className="text-xl font-bold dark:text-white font-serif">
            {recipe.name}
          </h2>
        </div>
        <button
          onClick={onClose}
          className="p-3 bg-gray-100 dark:bg-gray-800 rounded-2xl"
        >
          <X size={20} />
        </button>
      </header>

      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-900">
        <div
          className="h-full bg-orange-500 transition-all duration-500"
          style={{ width: `${((stepIndex + 1) / recipe.steps.length) * 100}%` }}
        />
      </div>

      {/* Main Instruction Area */}
      <main className="flex-1 flex flex-col items-center justify-center p-8 text-center">
        <span className="w-16 h-16 bg-orange-500 text-white rounded-4xl flex items-center justify-center text-2xl font-black mb-8 shadow-xl shadow-orange-200">
          {stepIndex + 1}
        </span>

        <h3 className="text-2xl sm:text-4xl font-bold text-gray-800 dark:text-gray-100 leading-tight transition-all duration-300">
          {recipe.steps[stepIndex]}
        </h3>

        <button
          onClick={speakStep}
          className="mt-12 p-4 bg-orange-50 dark:bg-orange-950/30 text-orange-600 rounded-full active:scale-90 transition-all"
        >
          <Volume2 size={32} />
        </button>
      </main>

      {/* Navigation Footer */}
      <footer className="p-8 flex gap-4">
        <button
          onClick={prevStep}
          disabled={stepIndex === 0}
          className={`flex-1 py-5 rounded-4xl font-black flex items-center justify-center gap-2 border-2 transition-all ${
            stepIndex === 0
              ? "opacity-20 border-gray-200"
              : "border-gray-900 dark:border-white active:scale-95"
          }`}
        >
          <ChevronLeft /> Back
        </button>

        {stepIndex === recipe.steps.length - 1 ? (
          <button
            onClick={onClose}
            className="flex-1 py-5 bg-green-500 text-white rounded-4xl font-black flex items-center justify-center gap-2 shadow-xl active:scale-95 transition-all"
          >
            <CheckCircle /> Finish
          </button>
        ) : (
          <button
            onClick={nextStep}
            className="flex-1 py-5 bg-orange-500 text-white rounded-4xl font-black flex items-center justify-center gap-2 shadow-xl active:scale-95 transition-all"
          >
            Next <ChevronRight />
          </button>
        )}
      </footer>
    </div>
  );
};

export default CookMode;

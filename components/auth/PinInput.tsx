"use client";

import { useState } from "react";

interface PinInputProps {
  value: string;
  onChange: (val: string) => void;
  label?: string;
}

export function PinInput({ value, onChange, label = "Enter 4-digit PIN" }: PinInputProps) {
  const [showPin, setShowPin] = useState(false);

  const handleNumpad = (digit: string) => {
    if (digit === "⌫") {
      onChange(value.slice(0, -1));
    } else if (value.length < 4) {
      onChange(value + digit);
    }
  };

  return (
    <div className="space-y-4">
      <label className="block text-sm font-semibold text-gray-700">{label}</label>

      {/* Display */}
      <div className="flex justify-center gap-3">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={`w-14 h-14 rounded-2xl border-2 flex items-center justify-center text-2xl font-black transition-colors ${
              value.length > i
                ? "border-blue-500 bg-blue-50 text-blue-800"
                : "border-gray-300 bg-gray-50 text-gray-300"
            }`}
          >
            {value.length > i ? (showPin ? value[i] : "●") : ""}
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setShowPin(!showPin)}
        className="w-full text-xs text-gray-400 text-center"
      >
        {showPin ? "Hide PIN" : "Show PIN"}
      </button>

      {/* Numpad */}
      <div className="grid grid-cols-3 gap-3 max-w-xs mx-auto">
        {["1","2","3","4","5","6","7","8","9","","0","⌫"].map((key, i) => (
          <button
            key={i}
            type="button"
            onClick={() => key && handleNumpad(key)}
            disabled={!key}
            className={`h-14 rounded-2xl text-xl font-bold transition-all ${
              key
                ? "bg-gray-100 hover:bg-blue-100 hover:text-blue-800 active:scale-95 text-gray-800"
                : "invisible"
            }`}
          >
            {key}
          </button>
        ))}
      </div>
    </div>
  );
}

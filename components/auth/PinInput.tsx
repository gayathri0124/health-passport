"use client";

import { useRef } from "react";

interface PinInputProps {
  value: string;
  onChange: (val: string) => void;
  label?: string;
}

export function PinInput({ value, onChange, label = "Enter 4-digit PIN" }: PinInputProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const getInputs = (): HTMLInputElement[] => {
    if (!containerRef.current) return [];
    return Array.from(containerRef.current.querySelectorAll("input"));
  };

  const handleChange = (index: number, raw: string) => {
    const digit = raw.replace(/\D/g, "").slice(-1);
    if (!digit) return;
    const chars = value.slice(0, 4).padEnd(4, " ").split("");
    chars[index] = digit;
    onChange(chars.join("").trimEnd().slice(0, 4));
    if (index < 3) setTimeout(() => getInputs()[index + 1]?.focus(), 0);
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    const inputs = getInputs();
    if (e.key === "Backspace") {
      e.preventDefault();
      if (value[index]) {
        const chars = value.slice(0, 4).padEnd(4, " ").split("");
        chars[index] = " ";
        onChange(chars.join("").trimEnd());
      } else if (index > 0) {
        const chars = value.slice(0, 4).padEnd(4, " ").split("");
        chars[index - 1] = " ";
        onChange(chars.join("").trimEnd());
        inputs[index - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputs[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 3) {
      inputs[index + 1]?.focus();
    }
  };

  const handleFocus = (index: number) => {
    const firstEmpty = value.length < 4 ? value.length : 3;
    if (index > firstEmpty) {
      setTimeout(() => getInputs()[firstEmpty]?.focus(), 0);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 4);
    onChange(pasted);
    const focusIdx = Math.min(pasted.length, 3);
    setTimeout(() => getInputs()[focusIdx]?.focus(), 0);
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-slate-300">{label}</label>
      <div ref={containerRef} className="flex gap-3 justify-center">
        {[0, 1, 2, 3].map((i) => (
          <input
            key={i}
            type="password"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            maxLength={1}
            value={value[i] !== undefined && value[i] !== " " ? value[i] : ""}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            onFocus={() => handleFocus(i)}
            onPaste={handlePaste}
            onClick={(e) => (e.currentTarget as HTMLInputElement).select()}
            className={`w-14 h-14 text-center text-xl font-semibold rounded-xl border-2 bg-slate-950 focus:outline-none transition-colors ${
              value[i] && value[i] !== " "
                ? "border-rose-500 text-slate-50"
                : "border-slate-700 text-slate-600 focus:border-rose-400"
            }`}
          />
        ))}
      </div>
      <p className="text-xs text-center text-slate-600">
        Type on your keyboard · Tab between boxes · Paste works too
      </p>
    </div>
  );
}

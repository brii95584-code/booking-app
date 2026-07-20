import { useRef } from "react";
import { cn } from "@/lib/utils";

export function InputOTP({ maxLength = 6, value, onChange, children }) {
  const refs = useRef([]);

  const handleChange = (i, digit) => {
    const chars = value.split("");
    chars[i] = digit.replace(/[^0-9]/g, "").slice(-1);
    const next = chars.join("").slice(0, maxLength);
    onChange(next);
    if (digit && i < maxLength - 1) refs.current[i + 1]?.focus();
  };

  const handleKeyDown = (i, e) => {
    if (e.key === "Backspace" && !value[i] && i > 0) {
      refs.current[i - 1]?.focus();
    }
  };

  return (
    <div className="flex gap-2 justify-center">
      {Array.from({ length: maxLength }).map((_, i) => (
        <input
          key={i}
          ref={(el) => (refs.current[i] = el)}
          value={value[i] || ""}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          inputMode="numeric"
          maxLength={1}
          className="w-11 h-13 sm:w-12 sm:h-14 text-center text-lg font-semibold rounded-2xl bg-stone-100 border border-transparent focus:outline-none focus:ring-2 focus:ring-pink-300 focus:bg-white"
        />
      ))}
      {children}
    </div>
  );
}

export function InputOTPSlot() {
  return null;
}

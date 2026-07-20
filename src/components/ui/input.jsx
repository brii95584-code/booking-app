import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export const Input = forwardRef(({ className, type = "text", ...props }, ref) => (
  <input
    type={type}
    ref={ref}
    className={cn(
      "w-full rounded-2xl bg-stone-100 border border-transparent text-sm px-4 py-3 focus:outline-none focus:ring-2 focus:ring-pink-300 focus:bg-white transition-colors",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

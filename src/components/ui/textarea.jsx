import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export const Textarea = forwardRef(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "w-full rounded-2xl bg-stone-100 border border-transparent text-sm px-4 py-3 focus:outline-none focus:ring-2 focus:ring-pink-300 focus:bg-white transition-colors min-h-[100px] resize-none",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

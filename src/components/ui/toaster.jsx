import { useToast } from "./use-toast";
import { dismissToast } from "./toast-store";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export function Toaster() {
  const { toasts } = useToast();

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            "fade-in rounded-2xl shadow-xl border px-4 py-3 flex items-start gap-3 bg-white",
            t.variant === "destructive" ? "border-red-200" : "border-stone-100"
          )}
        >
          <div className="flex-1 min-w-0">
            {t.title && (
              <p className={cn("text-sm font-semibold", t.variant === "destructive" ? "text-red-600" : "text-stone-900")}>
                {t.title}
              </p>
            )}
            {t.description && <p className="text-xs text-stone-500 mt-0.5">{t.description}</p>}
          </div>
          <button onClick={() => dismissToast(t.id)} className="text-stone-400 hover:text-stone-600">
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

import { useEffect, useState } from "react";
import { Scissors } from "lucide-react";

const SPLASH_STORAGE_KEY = "STYLO_splash_config";

function readSplashConfig() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SPLASH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function SplashScreen({ onDone }) {
  const [fading, setFading] = useState(false);
  const [config, setConfig] = useState(readSplashConfig() || { title: "STYLO", subtitle: "Book your next appointment", imageUrl: "" });

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFading(true), 1500);
    const doneTimer = setTimeout(() => onDone?.(), 2000);
    const handleConfigChange = () => setConfig(readSplashConfig() || { title: "STYLO", subtitle: "Book your next appointment", imageUrl: "" });

    window.addEventListener("STYLO:splash-updated", handleConfigChange);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
      window.removeEventListener("STYLO:splash-updated", handleConfigChange);
    };
  }, [onDone]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-stone-900 transition-opacity duration-500 ${
        fading ? "opacity-0" : "opacity-100"
      }`}
    >
      {config.imageUrl ? (
        <div className="mb-5 overflow-hidden rounded-[2rem] border border-white/10 bg-white/10 shadow-2xl shadow-black/20">
          <img src={config.imageUrl} alt="Splash screen art" className="h-40 w-40 object-cover" />
        </div>
      ) : (
        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-pink-400 to-blue-400 shadow-2xl shadow-pink-500/30">
          <Scissors className="h-10 w-10 text-white" />
        </div>
      )}
      <h1 className="text-3xl font-bold text-white">{config.title || "STYLO"}</h1>
      <p className="mt-1 text-sm text-stone-400">{config.subtitle || "Book your next appointment"}</p>
    </div>
  );
}


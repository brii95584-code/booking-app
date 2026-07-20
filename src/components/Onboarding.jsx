import { useState } from "react";
import { Scissors, CalendarDays, Home, ArrowRight } from "lucide-react";

const SLIDES = [
  {
    icon: Scissors,
    gradient: "from-pink-400 to-pink-600",
    title: "Discover Top Talent",
    subtitle: "Find barbers, hair stylists, and nail technicians near you — all in one place.",
  },
  {
    icon: CalendarDays,
    gradient: "from-blue-400 to-blue-600",
    title: "Book in Seconds",
    subtitle: "Pick a service, choose a time, and secure your spot with a small £2.99 fee.",
  },
  {
    icon: Home,
    gradient: "from-emerald-400 to-emerald-600",
    title: "We Come to You",
    subtitle: "Prefer to stay in? Many providers offer home service — book from your couch.",
  },
];

export function Onboarding() {
  const [step, setStep] = useState(0);
  const slide = SLIDES[step];
  const Icon = slide.icon;
  const isLast = step === SLIDES.length - 1;

  const complete = () => {
    localStorage.setItem("STYLO_onboarding_done", "true");
    window.location.reload();
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-pink-50 via-white to-blue-50 px-6 py-8">
      <div className="flex justify-end">
        {!isLast && (
          <button onClick={complete} className="text-sm text-stone-500 font-medium">
            Skip
          </button>
        )}
      </div>

      <div className="flex-1 flex flex-col items-center justify-center text-center max-w-sm mx-auto">
        <div
          className={`w-32 h-32 rounded-3xl bg-gradient-to-br ${slide.gradient} flex items-center justify-center shadow-xl mb-8`}
        >
          <Icon className="w-14 h-14 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-stone-900">{slide.title}</h2>
        <p className="text-stone-500 mt-3">{slide.subtitle}</p>
      </div>

      <div className="flex justify-center gap-2 mb-8">
        {SLIDES.map((_, i) => (
          <div
            key={i}
            className={`h-2 rounded-full transition-all ${
              i === step ? "w-8 bg-pink-500" : "w-2 bg-stone-200"
            }`}
          />
        ))}
      </div>

      <button
        onClick={() => (isLast ? complete() : setStep((s) => s + 1))}
        className="w-full h-14 rounded-2xl bg-pink-500 hover:bg-pink-600 shadow-lg shadow-pink-500/30 text-white font-semibold flex items-center justify-center gap-2"
      >
        {isLast ? "Get Started" : "Next"}
        <ArrowRight className="w-5 h-5" />
      </button>
    </div>
  );
}


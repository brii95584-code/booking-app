import { useEffect, useState } from "react";
import { AlertTriangle, BellRing, Sparkles } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { getActiveAnnouncementsForUser } from "@/lib/announcements";

const STYLES = {
  maintenance: "border-amber-200 bg-amber-50 text-amber-900",
  alert: "border-rose-200 bg-rose-50 text-rose-900",
  update: "border-emerald-200 bg-emerald-50 text-emerald-900",
};

export function AnnouncementBanner() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);

  const audienceMode = user?.role === "admin" ? "customer" : user?.user_type === "provider" ? "provider" : "customer";

  useEffect(() => {
    const sync = () => setItems(getActiveAnnouncementsForUser(audienceMode));
    sync();

    const onUpdate = () => sync();
    window.addEventListener("STYLO:announcements-updated", onUpdate);
    return () => window.removeEventListener("STYLO:announcements-updated", onUpdate);
  }, [audienceMode]);

  if (items.length === 0) return null;

  const latest = items[0];
  const tone = STYLES[latest.type] || STYLES.alert;

  return (
    <div className="mx-auto mb-4 max-w-7xl px-4 lg:px-8">
      <div className={`rounded-[22px] border px-4 py-3 shadow-sm ${tone}`}>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2">
            <div className="mt-0.5 rounded-full bg-white/70 p-1.5">
              {latest.type === "maintenance" ? (
                <AlertTriangle className="h-4 w-4" />
              ) : latest.type === "update" ? (
                <Sparkles className="h-4 w-4" />
              ) : (
                <BellRing className="h-4 w-4" />
              )}
            </div>
            <div>
              <p className="text-sm font-semibold">{latest.title}</p>
              <p className="text-sm opacity-90">{latest.message}</p>
            </div>
          </div>
          <div className="rounded-full bg-white/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em]">
            {latest.type}
          </div>
        </div>
      </div>
    </div>
  );
}


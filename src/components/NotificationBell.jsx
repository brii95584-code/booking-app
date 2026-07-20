import { useEffect, useRef, useState } from "react";
import { Bell, Megaphone } from "lucide-react";
import { format } from "date-fns";
import { Booking } from "@/api/entities";
import { useAuth } from "@/contexts/AuthContext";
import { getActiveAnnouncementsForUser } from "@/lib/announcements";

const STATUS_PILL = {
  confirmed: "bg-emerald-50 text-emerald-600",
  pending: "bg-amber-50 text-amber-600",
  completed: "bg-stone-100 text-stone-500",
  cancelled: "bg-red-50 text-red-500",
};

export function NotificationBell({ userType = "customer" }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const ref = useRef(null);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const query = userType === "provider" ? { provider_user_id: user.id } : { customer_id: user.id };
      try {
        const bookings = await Booking.filter(query, "-date", 10);
        const announcements = getActiveAnnouncementsForUser(userType);
        const merged = [
          ...announcements.map((item) => ({ ...item, kind: "announcement" })),
          ...bookings.map((item) => ({ ...item, kind: "booking" })),
        ];
        setItems(merged);
      } catch (e) {
        // On error, still show announcements
        const announcements = getActiveAnnouncementsForUser(userType);
        setItems(announcements.map((item) => ({ ...item, kind: "announcement" })));
      }
    })();
  }, [user, userType]);

  useEffect(() => {
    function handleOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    function handleEscape(e) {
      if (e.key === "Escape") setOpen(false);
    }
    function refreshAnnouncements() {
      if (!user) return;
      const announcements = getActiveAnnouncementsForUser(userType);
      setItems((prev) => {
        const bookings = prev.filter((item) => item.kind === "booking");
        return [
          ...announcements.map((item) => ({ ...item, kind: "announcement" })),
          ...bookings,
        ];
      });
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    window.addEventListener("STYLO:announcements-updated", refreshAnnouncements);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("STYLO:announcements-updated", refreshAnnouncements);
    };
  }, [user, userType]);

  const isProvider = userType === "provider";
  const bellBtn = isProvider
    ? "w-11 h-11 rounded-full bg-white/15 flex items-center justify-center relative"
    : "w-11 h-11 rounded-full bg-white border border-stone-200 shadow-sm flex items-center justify-center relative";
  const dotColor = isProvider ? "bg-amber-300" : "bg-pink-500";

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} className={bellBtn}>
        <Bell className={`w-5 h-5 ${isProvider ? "text-white" : "text-stone-600"}`} />
        {items.length > 0 && (
          <span className={`absolute top-2.5 right-2.5 w-2 h-2 rounded-full ${dotColor}`} />
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-stone-100 shadow-xl bg-white z-50 fade-in overflow-hidden">
          <div className="p-3 border-b border-stone-50 font-semibold text-sm text-stone-900">
            Notifications
          </div>
          <div className="max-h-72 overflow-y-auto">
            {items.length === 0 ? (
              <div className="py-8 flex flex-col items-center text-center px-4">
                <Bell className="w-6 h-6 text-stone-300 mb-2" />
                <p className="text-sm text-stone-400">You're all caught up</p>
              </div>
            ) : (
              items.map((item) => (
                <div key={`${item.kind}-${item.id}`} className="p-3 border-b border-stone-50 last:border-0">
                  {item.kind === "announcement" ? (
                    <div>
                      <div className="flex items-center gap-2">
                        <Megaphone className="h-4 w-4 text-amber-500" />
                        <p className="text-sm font-semibold text-stone-800">{item.title}</p>
                      </div>
                      <p className="mt-1 text-sm text-stone-600">{item.message}</p>
                      <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-stone-400">{item.type}</p>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium text-stone-800 truncate">
                          {isProvider ? `${item.customer_name} · ${item.service_name}` : `${item.service_name} · ${item.provider_name}`}
                        </p>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full shrink-0 ${STATUS_PILL[item.status] || ""}`}>
                          {item.status}
                        </span>
                      </div>
                      <p className="text-xs text-stone-400 mt-0.5">
                        {item.date ? format(new Date(item.date), "EEE, MMM d") : ""} · {item.time}
                      </p>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}


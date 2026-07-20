import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { AreaChart, Area, XAxis, ResponsiveContainer } from "recharts";
import {
  Sparkles,
  PoundSterling,
  CalendarDays,
  Star,
  Users,
  Play,
  MessageCircle,
  Scissors,
  LogOut,
} from "lucide-react";
import { useProvider } from "@/hooks/useProvider";
import { NotificationBell } from "@/components/NotificationBell";
import { Booking } from "@/api/entities";
import { base44 } from "@/api/base44Client";

const cardBase = "bg-white rounded-3xl border border-[#FCE7F3] shadow-sm";

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good Morning";
  if (h < 18) return "Good Afternoon";
  return "Good Evening";
}

export default function ProviderDashboard() {
  const { provider, bookings, setBookings, me, loading } = useProvider();
  const [online, setOnline] = useState(true);

  const today = format(new Date(), "yyyy-MM-dd");

  const todaysBookings = useMemo(() => bookings.filter((b) => b.date === today), [bookings, today]);
  const todaysEarnings = useMemo(
    () => todaysBookings.filter((b) => b.status === "completed").reduce((sum, b) => sum + (b.price || 0), 0),
    [todaysBookings]
  );
  const upcoming = useMemo(
    () =>
      bookings
        .filter((b) => b.status === "pending" || b.status === "confirmed")
        .sort((a, b) => new Date(`${a.date}T${a.time}`) - new Date(`${b.date}T${b.time}`))[0],
    [bookings]
  );
  const totalClients = useMemo(() => new Set(bookings.map((b) => b.customer_id)).size, [bookings]);

  const chartData = useMemo(() => {
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    return days.map((d) => ({
      day: d,
      value: bookings.filter((b) => b.status === "completed").length
        ? Math.round(Math.random() * 40 + 10)
        : 0,
    }));
  }, [bookings]);

  const startService = async (id) => {
    await Booking.update(id, { status: "completed" });
    setBookings((bs) => bs.map((b) => (b.id === id ? { ...b, status: "completed" } : b)));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-luxcream flex justify-center pt-24">
        <div className="w-9 h-9 border-4 border-luxgold border-t-luxbrown rounded-full animate-spin" />
      </div>
    );
  }

  const firstName = (me?.full_name || "Provider").split(" ")[0];
  const initial = firstName[0]?.toUpperCase() || "P";

  return (
    <div className="min-h-screen bg-luxcream">
      <div className="bg-gradient-to-br from-pink-500 to-blue-500 px-5 pt-8 pb-6 rounded-b-[2rem] text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-luxgold flex items-center justify-center text-luxbrown font-bold overflow-hidden">
              {provider?.profile_image ? (
                <img src={provider.profile_image} alt="" className="w-full h-full object-cover" />
              ) : (
                initial
              )}
            </div>
            <div>
              <p className="text-sm text-white/80">{greeting()},</p>
              <p className="font-bold">{firstName} 👋</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => base44.auth.logout("/")}
              className="flex items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-3 py-1.5 text-sm font-medium text-white/90 transition hover:bg-white/20"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
            <NotificationBell userType="provider" />
          </div>
        </div>

        <div className="flex items-center justify-between mt-5">
          <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full bg-luxgold text-luxbrown font-medium">
            <Sparkles className="w-3.5 h-3.5" />
            {provider?.specialty?.replace("_", " ") || "Provider"}
          </span>
          <button
            onClick={() => setOnline((o) => !o)}
            className={`w-12 h-7 rounded-full flex items-center px-1 transition-colors ${
              online ? "bg-luxgold" : "bg-white/20"
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                online ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>
      </div>

      <div className="px-4 -mt-3 space-y-5">
        <div className="grid grid-cols-2 gap-3">
          {[
            { icon: PoundSterling, value: `£${todaysEarnings.toFixed(2)}`, label: "Today's Earnings" },
            { icon: CalendarDays, value: todaysBookings.length, label: "Today's Bookings" },
            { icon: Star, value: (provider?.rating || 0).toFixed(1), label: "Average Rating" },
            { icon: Users, value: totalClients, label: "Total Clients" },
          ].map(({ icon: Icon, value, label }) => (
            <div key={label} className={`${cardBase} p-4`}>
              <div className="w-10 h-10 rounded-2xl bg-luxgold-soft text-luxbrown flex items-center justify-center mb-2">
                <Icon className="w-5 h-5" />
              </div>
              <p className="text-2xl font-bold text-luxbrown">{value}</p>
              <p className="text-xs text-stone-500">{label}</p>
            </div>
          ))}
        </div>

        <div>
          <h3 className="text-base font-bold text-luxbrown mb-2">Upcoming Appointment</h3>
          {upcoming ? (
            <div className={`${cardBase} p-4`}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-luxgold-soft flex items-center justify-center font-semibold text-luxbrown shrink-0">
                  {upcoming.customer_name?.[0]?.toUpperCase() || "C"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-luxbrown text-sm">{upcoming.customer_name}</p>
                  <p className="text-xs text-stone-500">{upcoming.service_name}</p>
                </div>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-50 text-amber-600 shrink-0">
                  {upcoming.status}
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs text-stone-500 mt-3">
                <span className="flex items-center gap-1">
                  <CalendarDays className="w-3.5 h-3.5" /> {format(new Date(upcoming.date), "EEE, MMM d")}
                </span>
                <span className="flex items-center gap-1">
                  <Play className="w-3.5 h-3.5" /> {upcoming.time}
                </span>
                <span>{upcoming.duration_minutes}m</span>
                <span className="font-bold ml-auto text-luxbrown">£{upcoming.price}</span>
              </div>
              <div className="flex gap-2 mt-3">
                <Link
                  to={`/provider/bookings/${upcoming.id}`}
                  className="flex-1 text-center text-xs font-semibold py-2 rounded-xl bg-stone-100 text-stone-600"
                >
                  View Details
                </Link>
                <button
                  onClick={() => startService(upcoming.id)}
                  className="flex-1 text-xs font-semibold py-2 rounded-xl bg-luxbrown text-white"
                >
                  Start Service
                </button>
                <button className="w-9 rounded-xl bg-luxgold-soft flex items-center justify-center shrink-0">
                  <MessageCircle className="w-4 h-4 text-luxbrown" />
                </button>
              </div>
            </div>
          ) : (
            <div className={`${cardBase} p-6 text-center text-sm text-stone-400`}>No upcoming appointments</div>
          )}
        </div>

        <div>
          <h3 className="text-base font-bold text-luxbrown mb-2">Quick Actions</h3>
          <div className="grid grid-cols-4 gap-2">
            {[
              { icon: CalendarDays, label: "Calendar", to: "/provider/bookings" },
              { icon: PoundSterling, label: "Earnings", to: "/provider/earnings" },
              { icon: Scissors, label: "Services", to: "/provider/services" },
              { icon: Users, label: "Clients", to: "/provider/clients" },
            ].map(({ icon: Icon, label, to }) => (
              <Link key={label} to={to} className="flex flex-col items-center gap-1.5">
                <div className="w-16 h-16 rounded-3xl bg-luxgold-soft flex items-center justify-center">
                  <Icon className="w-7 h-7 text-luxbrown" />
                </div>
                <span className="text-[11px] text-stone-600">{label}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className={`${cardBase} p-4`}>
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="font-bold text-luxbrown text-sm">Earnings</p>
              <p className="text-xs text-stone-400">This week</p>
            </div>
            <Link to="/provider/earnings" className="text-xs text-luxbrown font-medium">
              View →
            </Link>
          </div>
          <div className="h-32">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="earningsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#93C5FD" stopOpacity={0.6} />
                    <stop offset="100%" stopColor="#93C5FD" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#a8a29e" }} axisLine={false} tickLine={false} />
                <Area type="monotone" dataKey="value" stroke="#3B82F6" strokeWidth={2.5} fill="url(#earningsFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div>
          <h3 className="text-base font-bold text-luxbrown mb-2">Recent Reviews</h3>
          {provider?.reviews?.length ? (
            <div className="space-y-2">
              {provider.reviews.slice(0, 3).map((r, i) => (
                <div key={i} className={`${cardBase} p-4`}>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-luxgold-soft flex items-center justify-center font-semibold text-luxbrown text-sm shrink-0">
                      {r.customer_name?.[0]?.toUpperCase() || "C"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-luxbrown">{r.customer_name}</p>
                      <div className="flex text-amber-400 text-xs">
                        {"★".repeat(Math.round(r.rating || 0))}
                      </div>
                    </div>
                    <span className="text-xs text-stone-400 shrink-0">
                      {r.date ? format(new Date(r.date), "MMM d") : ""}
                    </span>
                  </div>
                  <p className="text-sm text-stone-600 mt-2">{r.text}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className={`${cardBase} p-6 text-center text-sm text-stone-400`}>No reviews yet</div>
          )}
        </div>
      </div>
    </div>
  );
}

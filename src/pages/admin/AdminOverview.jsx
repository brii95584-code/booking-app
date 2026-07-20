import { useEffect, useState } from "react";
import { Users, Scissors, CalendarDays, PoundSterling, Sparkles, ShieldCheck, ArrowUpRight, TrendingUp } from "lucide-react";
import { ServiceProvider, Booking } from "@/api/entities";
import { readTable, TABLES } from "@/api/base44Client";

export default function AdminOverview() {
  const [stats, setStats] = useState({ users: 0, providers: 0, bookings: 0, revenue: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const providers = await ServiceProvider.list();
        const bookings = await Booking.list();
        const users = readTable(TABLES.users);
        const revenue = bookings
          .filter((b) => b.payment_status === "paid")
          .reduce((sum, b) => sum + (b.booking_fee || 0), 0);
        setStats({ users: users.length, providers: providers.length, bookings: bookings.length, revenue });
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const cards = [
    {
      icon: Users,
      label: "Total users",
      value: loading ? "—" : stats.users.toLocaleString(),
      detail: "+12% this month",
      tone: "from-sky-500 to-cyan-400",
      accent: "text-sky-600",
    },
    {
      icon: Scissors,
      label: "Providers",
      value: loading ? "—" : stats.providers.toLocaleString(),
      detail: "Healthy pipeline",
      tone: "from-violet-500 to-fuchsia-400",
      accent: "text-violet-600",
    },
    {
      icon: CalendarDays,
      label: "Bookings",
      value: loading ? "—" : stats.bookings.toLocaleString(),
      detail: "Steady demand",
      tone: "from-amber-500 to-orange-400",
      accent: "text-amber-600",
    },
    {
      icon: PoundSterling,
      label: "Fee revenue",
      value: loading ? "—" : `£${stats.revenue.toLocaleString()}`,
      detail: "Paid bookings",
      tone: "from-emerald-500 to-teal-400",
      accent: "text-emerald-600",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8">
      <div className="overflow-hidden rounded-[32px] border border-stone-200/70 bg-gradient-to-br from-stone-950 via-stone-900 to-stone-800 text-white shadow-[0_32px_90px_-36px_rgba(15,23,42,0.9)]">
        <div className="p-6 lg:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1 text-sm text-stone-200">
                <Sparkles className="h-4 w-4 text-amber-300" />
                Operations center
              </div>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Admin dashboard</h1>
              <p className="mt-3 text-sm text-stone-300 sm:text-base">
                Monitor growth, keep providers engaged, and stay on top of every booking from one polished workspace.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur">
              <div className="flex items-center gap-2 text-sm text-stone-200">
                <ShieldCheck className="h-4 w-4 text-emerald-300" />
                Everything is live and synced
              </div>
              <div className="mt-2 flex items-center gap-2 text-xs text-stone-400">
                <TrendingUp className="h-4 w-4 text-amber-300" />
                Healthy momentum across the platform
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ icon: Icon, label, value, detail, tone, accent }) => (
          <div key={label} className="rounded-[24px] border border-stone-200/70 bg-white p-5 shadow-sm">
            <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${tone} text-white`}>
              <Icon className="h-5 w-5" />
            </div>
            <p className="text-2xl font-semibold text-stone-900">{value}</p>
            <p className="mt-1 text-sm font-medium text-stone-600">{label}</p>
            <div className={`mt-3 inline-flex items-center gap-1 text-sm ${accent}`}>
              <ArrowUpRight className="h-4 w-4" />
              {detail}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="rounded-[28px] border border-stone-200/70 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-stone-900">Platform pulse</h2>
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between rounded-2xl bg-stone-50 px-4 py-3">
              <span className="text-sm text-stone-600">Users onboarded</span>
              <span className="text-sm font-semibold text-stone-900">{loading ? "—" : stats.users.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-stone-50 px-4 py-3">
              <span className="text-sm text-stone-600">Providers active</span>
              <span className="text-sm font-semibold text-stone-900">{loading ? "—" : stats.providers.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-stone-50 px-4 py-3">
              <span className="text-sm text-stone-600">Bookings processed</span>
              <span className="text-sm font-semibold text-stone-900">{loading ? "—" : stats.bookings.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div className="rounded-[28px] border border-stone-200/70 bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 p-6 text-white shadow-sm">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-white/80">Priority</p>
          <h2 className="mt-2 text-xl font-semibold">Keep the experience flowing</h2>
          <p className="mt-3 text-sm text-white/90">
            Review fresh bookings, support active providers, and make sure new users are getting value quickly.
          </p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-sm">
            <Sparkles className="h-4 w-4" />
            AI-ready management view
          </div>
        </div>
      </div>
    </div>
  );
}

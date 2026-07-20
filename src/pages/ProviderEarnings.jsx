import { useMemo } from "react";
import { subDays, format } from "date-fns";
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Coins, CheckCircle2, Users, TrendingUp } from "lucide-react";
import { useProvider } from "@/hooks/useProvider";

const cardBase = "bg-white rounded-3xl border border-[#FCE7F3] shadow-sm";

export default function ProviderEarnings() {
  const { bookings, loading } = useProvider();

  const completed = useMemo(() => bookings.filter((b) => b.status === "completed"), [bookings]);
  const total = useMemo(() => completed.reduce((s, b) => s + (b.price || 0), 0), [completed]);
  const totalClients = useMemo(() => new Set(bookings.map((b) => b.customer_id)).size, [bookings]);
  const avgValue = completed.length ? total / completed.length : 0;

  const weeklyData = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = subDays(new Date(), 6 - i);
      const dateStr = format(d, "yyyy-MM-dd");
      const dayEarnings = completed
        .filter((b) => b.date === dateStr)
        .reduce((s, b) => s + (b.price || 0), 0);
      return { day: format(d, "EEE"), value: dayEarnings };
    });
  }, [completed]);

  if (loading) {
    return (
      <div className="min-h-screen bg-luxcream flex justify-center pt-24">
        <div className="w-9 h-9 border-4 border-luxgold border-t-luxbrown rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-luxcream px-4 py-6">
      <h1 className="text-2xl font-bold text-luxbrown mb-4">Earnings</h1>

      <div className="rounded-3xl bg-gradient-to-br from-pink-500 to-blue-500 p-6 text-white relative overflow-hidden">
        <div className="w-14 h-14 rounded-2xl bg-luxgold flex items-center justify-center absolute top-5 right-5">
          <Coins className="w-6 h-6 text-luxbrown" />
        </div>
        <p className="text-sm text-white/80">Total Earnings</p>
        <p className="text-4xl font-bold mt-1">£{total.toFixed(2)}</p>
        <p className="text-xs text-white/70 mt-1">All time from completed bookings</p>
      </div>

      <div className="grid grid-cols-3 gap-3 mt-4">
        {[
          { icon: CheckCircle2, value: completed.length, label: "Completed Bookings" },
          { icon: Users, value: totalClients, label: "Total Clients" },
          { icon: TrendingUp, value: `£${avgValue.toFixed(0)}`, label: "Avg. Booking Value" },
        ].map(({ icon: Icon, value, label }) => (
          <div key={label} className={`${cardBase} p-3 text-center`}>
            <Icon className="w-5 h-5 text-luxbrown mx-auto mb-1" />
            <p className="text-lg font-bold text-luxbrown">{value}</p>
            <p className="text-[10px] text-stone-500">{label}</p>
          </div>
        ))}
      </div>

      <div className={`${cardBase} p-4 mt-4`}>
        <p className="font-bold text-luxbrown text-sm">Weekly Earnings</p>
        <p className="text-xs text-stone-400 mb-2">Last 7 days</p>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyData}>
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#a8a29e" }} axisLine={false} tickLine={false} />
              <Tooltip formatter={(v) => [`£${v}`, "Earnings"]} cursor={{ fill: "rgba(96,165,250,0.1)" }} />
              <Bar dataKey="value" fill="#60A5FA" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

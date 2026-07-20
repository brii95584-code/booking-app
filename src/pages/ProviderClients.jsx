import { useMemo, useState } from "react";
import { Crown, CalendarDays, Search } from "lucide-react";
import { useProvider } from "@/hooks/useProvider";

const cardBase = "bg-white rounded-3xl border border-[#FCE7F3] shadow-sm";

export default function ProviderClients() {
  const { bookings, loading } = useProvider();
  const [search, setSearch] = useState("");

  const clients = useMemo(() => {
    const map = new Map();
    bookings.forEach((b) => {
      const key = b.customer_id || b.customer_name;
      if (!key) return;
      const existing = map.get(key) || {
        name: b.customer_name,
        count: 0,
        spent: 0,
        lastDate: b.date,
      };
      existing.count += 1;
      existing.spent += b.price || 0;
      if (!existing.lastDate || new Date(b.date) > new Date(existing.lastDate)) {
        existing.lastDate = b.date;
      }
      map.set(key, existing);
    });
    return Array.from(map.values())
      .filter((c) => !search || c.name?.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => b.count - a.count);
  }, [bookings, search]);

  return (
    <div className="min-h-screen bg-luxcream px-4 py-6">
      <h1 className="text-2xl font-bold text-luxbrown mb-4">Clients</h1>

      <div className="relative mb-5">
        <Search className="w-4 h-4 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search clients..."
          className="w-full rounded-2xl bg-white border border-[#FCE7F3] py-3 pl-11 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-luxgold"
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-9 h-9 border-4 border-luxgold border-t-luxbrown rounded-full animate-spin" />
        </div>
      ) : clients.length === 0 ? (
        <p className="text-center text-sm text-stone-400 py-16">No clients yet.</p>
      ) : (
        <div className="space-y-2">
          {clients.map((c, i) => (
            <div key={i} className={`${cardBase} p-4 flex items-center gap-3`}>
              <div className="w-11 h-11 rounded-full bg-luxgold-soft flex items-center justify-center font-semibold text-luxbrown shrink-0">
                {c.name?.[0]?.toUpperCase() || "C"}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="font-medium text-luxbrown text-sm truncate">{c.name}</p>
                  {c.count >= 3 && (
                    <span className="flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded-full bg-luxgold text-luxbrown">
                      <Crown className="w-3 h-3" /> VIP
                    </span>
                  )}
                </div>
                <p className="text-xs text-stone-400">+44 ••• ••• {String(i).padStart(2, "0")}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs text-stone-500 flex items-center gap-1 justify-end">
                  <CalendarDays className="w-3 h-3" /> {c.count}
                </p>
                <p className="text-sm font-semibold text-luxbrown">£{c.spent.toFixed(0)} spent</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

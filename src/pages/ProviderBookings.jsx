import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { format, isToday, isTomorrow } from "date-fns";
import { Search, Clock, ChevronRight } from "lucide-react";
import { useProvider } from "@/hooks/useProvider";

const STATUS_PILL = {
  confirmed: "bg-emerald-50 text-emerald-700",
  pending: "bg-amber-50 text-amber-700",
  completed: "bg-stone-100 text-stone-500",
  cancelled: "bg-red-50 text-red-600",
};

export default function ProviderBookings() {
  const { bookings, loading } = useProvider();
  const [tab, setTab] = useState("upcoming");
  const [search, setSearch] = useState("");

  const pendingCount = bookings.filter((b) => b.status === "pending").length;

  const filtered = useMemo(() => {
    let list = bookings;
    if (tab === "upcoming") list = list.filter((b) => b.status === "confirmed" || b.status === "pending");
    if (tab === "pending") list = list.filter((b) => b.status === "pending");
    if (tab === "past") list = list.filter((b) => b.status === "completed" || b.status === "cancelled");
    if (search) {
      list = list.filter(
        (b) =>
          b.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
          b.service_name?.toLowerCase().includes(search.toLowerCase())
      );
    }
    return list;
  }, [bookings, tab, search]);

  const groups = useMemo(() => {
    const today = [];
    const tomorrow = [];
    const later = [];
    filtered.forEach((b) => {
      const d = new Date(b.date);
      if (isToday(d)) today.push(b);
      else if (isTomorrow(d)) tomorrow.push(b);
      else later.push(b);
    });
    return { today, tomorrow, later };
  }, [filtered]);

  const renderGroup = (label, items) => {
    if (items.length === 0) return null;
    return (
      <div key={label} className="mb-5">
        <p className="text-xs font-semibold uppercase text-stone-400 mb-2">{label}</p>
        <div className="space-y-2">
          {items.map((b) => (
            <Link
              key={b.id}
              to={`/provider/bookings/${b.id}`}
              className="flex items-center gap-3 bg-white rounded-2xl border border-[#FCE7F3] p-3"
            >
              <div className="w-14 h-14 rounded-2xl bg-luxgold-soft flex flex-col items-center justify-center shrink-0">
                <span className="text-sm font-bold text-luxbrown">{b.time}</span>
                <span className="text-[10px] text-stone-500">{b.duration_minutes}m</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-luxbrown text-sm truncate">{b.customer_name}</p>
                <p className="text-xs text-stone-500 truncate">{b.service_name}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-sm font-semibold text-stone-800">£{b.price}</p>
                <span className={`text-[10px] px-2 py-0.5 rounded-full ${STATUS_PILL[b.status] || ""}`}>
                  {b.status}
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-stone-300 shrink-0" />
            </Link>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-luxcream px-4 py-6">
      <h1 className="text-2xl font-bold text-luxbrown mb-4">Bookings</h1>

      <div className="relative mb-4">
        <Search className="w-4 h-4 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search bookings..."
          className="w-full rounded-2xl bg-white border border-[#FCE7F3] py-3 pl-11 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-luxgold"
        />
      </div>

      <div className="flex gap-2 mb-5">
        {[
          { key: "upcoming", label: "Upcoming" },
          { key: "pending", label: "Pending", count: pendingCount },
          { key: "past", label: "Past" },
        ].map(({ key, label, count }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium ${
              tab === key ? "bg-luxbrown text-white" : "bg-white text-stone-600 border border-[#FCE7F3]"
            }`}
          >
            {label}
            {count > 0 && (
              <span className="text-[10px] px-1.5 rounded-full bg-luxgold text-luxbrown">{count}</span>
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-9 h-9 border-4 border-luxgold border-t-luxbrown rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center text-center py-16">
          <div className="w-14 h-14 rounded-full bg-luxgold-soft flex items-center justify-center mb-3">
            <Clock className="w-7 h-7 text-luxbrown" />
          </div>
          <p className="text-sm text-stone-400">No {tab} bookings</p>
        </div>
      ) : (
        <>
          {renderGroup("Today", groups.today)}
          {renderGroup("Tomorrow", groups.tomorrow)}
          {renderGroup("Later", groups.later)}
        </>
      )}
    </div>
  );
}

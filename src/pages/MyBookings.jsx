import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { format, isPast } from "date-fns";
import { Calendar, Clock, MapPin, Info } from "lucide-react";
import { Booking } from "@/api/entities";
import { useAuth } from "@/contexts/AuthContext";
import { useCurrency } from "@/contexts/CurrencyContext";
import { formatPrice } from "@/lib/currency";

const STATUS_PILL = {
  confirmed: "bg-emerald-50 text-emerald-700",
  pending: "bg-amber-50 text-amber-700",
  completed: "bg-stone-100 text-stone-500",
  cancelled: "bg-red-50 text-red-600",
};

export default function MyBookings() {
  const { user } = useAuth();
  const { currency } = useCurrency();
  const [bookings, setBookings] = useState([]);
  const [tab, setTab] = useState("upcoming");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!user) return;
      try {
        const list = await Booking.filter({ customer_id: user.id }, "-date");
        setBookings(list);
      } catch (e) {
        setBookings([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  const isBookingPast = (b) => isPast(new Date(`${b.date}T${b.time || "00:00"}`)) || b.status === "completed";

  const filtered = bookings.filter((b) => (tab === "upcoming" ? !isBookingPast(b) : isBookingPast(b)));

  const cancelBooking = async (id) => {
    try {
      await Booking.update(id, { status: "cancelled" });
      setBookings((bs) => bs.map((b) => (b.id === id ? { ...b, status: "cancelled" } : b)));
    } catch (e) {
      // ignore error but keep UI consistent
      setBookings((bs) => bs.map((b) => (b.id === id ? { ...b, status: "cancelled" } : b)));
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-stone-900 mb-5">My Bookings</h1>

      <div className="flex bg-stone-100 rounded-2xl p-1 mb-6">
        {["upcoming", "past"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2 rounded-xl text-sm font-medium capitalize ${
              tab === t ? "bg-white text-pink-600 shadow-sm" : "text-stone-500"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-pink-200 border-t-pink-500 rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <p className="text-center text-stone-400 py-12 text-sm">No {tab} bookings.</p>
      ) : (
        <div className="space-y-3">
          {filtered.map((b) => (
            <div key={b.id} className="bg-white rounded-2xl border border-stone-100 p-4">
              <div className="flex items-start gap-3">
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-pink-100 to-blue-100 flex items-center justify-center shrink-0">
                  <Calendar className="w-6 h-6 text-pink-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-stone-900 text-sm">{b.service_name}</p>
                      <p className="text-xs text-stone-500">{b.provider_name}</p>
                    </div>
                    <span className={`text-[11px] px-2 py-0.5 rounded-full shrink-0 ${STATUS_PILL[b.status] || ""}`}>
                      {b.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-xs text-stone-500">
                    <span>{format(new Date(b.date), "EEE, MMM d, yyyy")}</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {b.time}
                    </span>
                    {b.home_booking && b.customer_address && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {b.customer_address}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between mt-3 pt-3 border-t border-stone-50">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-stone-800">{formatPrice(b.price, currency)}</span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full ${
                      b.payment_status === "paid" ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
                    }`}
                  >
                    {b.payment_status}
                  </span>
                </div>
                {tab === "upcoming" && b.status !== "cancelled" && (
                  b.payment_status !== "paid" ? (
                    <Link
                      to={`/checkout/${b.id}`}
                      className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-pink-500 text-white"
                    >
                      Pay £2.99
                    </Link>
                  ) : (
                    <button
                      onClick={() => cancelBooking(b.id)}
                      className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-red-50 text-red-600"
                    >
                      Cancel
                    </button>
                  )
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-start gap-2 bg-blue-50 border border-blue-100 rounded-2xl p-4 mt-6">
        <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
        <p className="text-xs text-blue-700">
          Need to reschedule? You can cancel your booking up to 2 hours before the appointment.
        </p>
      </div>
    </div>
  );
}

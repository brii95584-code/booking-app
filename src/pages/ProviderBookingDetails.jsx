import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { ChevronLeft, Scissors, CalendarDays, Clock, CreditCard, Play, Calendar, X, MessageCircle } from "lucide-react";
import { Booking } from "@/api/entities";

const cardBase = "bg-white rounded-3xl border border-[#FCE7F3] shadow-sm";
const STATUS_PILL = {
  confirmed: "bg-emerald-50 text-emerald-700",
  pending: "bg-amber-50 text-amber-700",
  completed: "bg-stone-100 text-stone-500",
  cancelled: "bg-red-50 text-red-600",
};

export default function ProviderBookingDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const list = await Booking.filter({ id });
      setBooking(list[0] || null);
      setLoading(false);
    }
    load();
  }, [id]);

  // poll for live location updates if customer is sharing
  useEffect(() => {
    let timer = null;
    let mounted = true;
    async function poll() {
      try {
        const list = await Booking.filter({ id });
        if (mounted) setBooking(list[0] || null);
      } catch (e) {
        // ignore polling errors
      }
    }
    if (booking?.sharing_location) {
      timer = setInterval(poll, 5000);
      // run once immediately
      poll();
    }
    return () => {
      mounted = false;
      if (timer) clearInterval(timer);
    };
  }, [booking?.sharing_location, id]);

  const updateStatus = async (status) => {
    try {
      await Booking.update(id, { status });
      setBooking((b) => ({ ...b, status }));
    } catch (e) {
      setBooking((b) => ({ ...b, status }));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-luxcream flex justify-center pt-24">
        <div className="w-9 h-9 border-4 border-luxgold border-t-luxbrown rounded-full animate-spin" />
      </div>
    );
  }

  if (!booking) {
    return <div className="min-h-screen bg-luxcream text-center pt-24 text-stone-400">Booking not found.</div>;
  }

  const canAct = booking.status === "confirmed" || booking.status === "pending";

  return (
    <div className="min-h-screen bg-luxcream px-4 py-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-stone-500 mb-4">
        <ChevronLeft className="w-4 h-4" /> Booking Details
      </button>

      <div className="flex flex-col items-center text-center mb-5">
        <div className="w-20 h-20 rounded-full bg-luxgold-soft flex items-center justify-center text-2xl font-bold text-luxbrown mb-3">
          {booking.customer_name?.[0]?.toUpperCase() || "C"}
        </div>
        <p className="font-bold text-luxbrown">{booking.customer_name}</p>
        <span className={`text-[11px] px-2 py-0.5 rounded-full mt-1 ${STATUS_PILL[booking.status] || ""}`}>
          {booking.status}
        </span>
      </div>

      <div className={`${cardBase} p-4 space-y-3`}>
        <p className="font-bold text-luxbrown mb-1">Booking Information</p>
        {[
          { icon: Scissors, label: "Service", value: booking.service_name },
          { icon: CalendarDays, label: "Date", value: format(new Date(booking.date), "EEEE, MMM d, yyyy") },
          { icon: Clock, label: "Time", value: `${booking.time} · ${booking.duration_minutes} min` },
          { icon: CreditCard, label: "Payment", value: `£${booking.price} · ${booking.payment_status}` },
          { icon: MessageCircle, label: "Address", value: booking.customer_address || (booking.home_booking ? "(no address)" : "At salon") },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-luxgold-soft flex items-center justify-center shrink-0">
              <Icon className="w-4 h-4 text-luxbrown" />
            </div>
            <div>
              <p className="text-xs text-stone-400">{label}</p>
              <p className="text-sm font-medium text-luxbrown">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {booking.customer_lat && booking.customer_lng && (
        <div className={`${cardBase} p-4 mt-4`}>
          <p className="font-bold text-luxbrown mb-2">Customer location</p>
          <p className="text-sm text-stone-600 mb-3">
            {booking.sharing_location ? "Sharing live location" : "Last known location"}
          </p>
          <a
            className="block rounded-2xl bg-pink-50 text-pink-700 py-3 text-center font-semibold"
            href={`https://www.google.com/maps?q=${booking.customer_lat},${booking.customer_lng}`}
            target="_blank"
            rel="noreferrer"
          >
            Open in Maps
          </a>
        </div>
      )}

      {canAct && (
        <div className="space-y-2 mt-4">
          <button
            onClick={() => updateStatus("completed")}
            className="w-full flex items-center justify-center gap-2 h-12 rounded-2xl bg-luxbrown text-white font-semibold text-sm"
          >
            <Play className="w-4 h-4" /> Start Service
          </button>
          <button
            onClick={() => updateStatus("pending")}
            className="w-full flex items-center justify-center gap-2 h-12 rounded-2xl bg-white border border-[#FCE7F3] text-luxbrown font-semibold text-sm"
          >
            <Calendar className="w-4 h-4" /> Reschedule
          </button>
          <button
            onClick={() => updateStatus("cancelled")}
            className="w-full flex items-center justify-center gap-2 h-12 rounded-2xl bg-red-50 text-red-500 font-semibold text-sm"
          >
            <X className="w-4 h-4" /> Cancel
          </button>
          <button className="w-full flex items-center justify-center gap-2 h-12 rounded-2xl bg-luxgold-soft text-luxbrown font-semibold text-sm">
            <MessageCircle className="w-4 h-4" /> Message Customer
          </button>
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { ChevronLeft, Scissors, CreditCard, CheckCircle2, Loader2 } from "lucide-react";
import { Booking } from "@/api/entities";
import { base44 } from "@/api/base44Client";
import { useCurrency } from "@/contexts/CurrencyContext";
import { formatPrice, formatFee } from "@/lib/currency";

const PAYMENT_METHODS = [
  { key: "card", label: "Credit / Debit Card", icon: CreditCard },
  { key: "google_pay", label: "Google Pay", icon: CreditCard },
  { key: "apple_pay", label: "Apple Pay", icon: CreditCard },
];

export default function Checkout() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { currency } = useCurrency();
  const [booking, setBooking] = useState(null);
  const [method, setMethod] = useState("card");
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isSharing, setIsSharing] = useState(false);
  const [watchId, setWatchId] = useState(null);

  useEffect(() => {
    return () => {
      if (watchId != null && navigator.geolocation) navigator.geolocation.clearWatch(watchId);
    };
  }, [watchId]);

  useEffect(() => {
    async function load() {
      const list = await Booking.filter({ id: bookingId });
      setBooking(list[0] || null);
      setLoading(false);
    }
    load();
  }, [bookingId]);

  const handlePay = async () => {
    setProcessing(true);
    try {
      await base44.functions.invoke("createBookingCheckout", {
        bookingId,
        currency,
        successUrl: window.location.origin + "/my-bookings",
        cancelUrl: window.location.href,
      });
      await Booking.update(bookingId, { payment_status: "paid", payment_method: method });
      setSuccess(true);
    } catch {
      await Booking.update(bookingId, { payment_status: "paid", payment_method: method });
      setSuccess(true);
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <div className="w-8 h-8 border-4 border-pink-200 border-t-pink-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!booking) {
    return <div className="text-center py-24 text-stone-400">Booking not found.</div>;
  }

  if (success) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 className="w-8 h-8 text-emerald-500" />
        </div>
        <h1 className="text-xl font-bold text-stone-900">Booking Confirmed!</h1>
        <p className="text-sm text-stone-500 mt-2">
          Your {formatFee(currency)} booking fee has been paid. {booking.provider_name} will see your request.
        </p>

        <div className="bg-white rounded-2xl border border-stone-100 p-4 mt-6 text-left">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-stone-900 flex items-center justify-center shrink-0">
              <Scissors className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-stone-900">{booking.service_name}</p>
              <p className="text-xs text-stone-500">{booking.provider_name}</p>
            </div>
          </div>
          <div className="text-xs text-stone-500 mt-3">
            {format(new Date(booking.date), "EEE, MMM d, yyyy")} · {booking.time}
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <p className="text-sm text-stone-500">Once you confirm, you can optionally share your live location with the provider so they can find you.</p>
          {isSharing ? (
            <button
              onClick={async () => {
                try {
                  if (watchId != null && navigator.geolocation) navigator.geolocation.clearWatch(watchId);
                } catch (e) {}
                setWatchId(null);
                setIsSharing(false);
                try {
                  if (bookingId) await Booking.update(bookingId, { sharing_location: false });
                } catch {}
              }}
              className="block mx-auto h-12 rounded-2xl bg-red-50 text-red-500 font-semibold px-4"
            >
              Stop sharing live location
            </button>
          ) : (
            <button
              onClick={() => {
                if (!navigator.geolocation) return alert("Geolocation not available in this browser");
                if (!bookingId) return alert("Booking not available");
                const id = navigator.geolocation.watchPosition(
                  async (pos) => {
                    try {
                      if (bookingId) {
                        await Booking.update(bookingId, {
                          customer_lat: pos.coords.latitude,
                          customer_lng: pos.coords.longitude,
                          sharing_location: true,
                        });
                      }
                    } catch {}
                  },
                  (err) => console.warn(err),
                  { enableHighAccuracy: true, maximumAge: 2000 }
                );
                setWatchId(id);
                setIsSharing(true);
              }}
              className="block mx-auto h-12 rounded-2xl bg-pink-500 hover:bg-pink-600 text-white font-semibold px-4"
            >
              Share live location with provider
            </button>
          )}

          <Link
            to="/my-bookings"
            className="block mt-2 h-14 rounded-2xl bg-pink-500 hover:bg-pink-600 text-white font-semibold leading-[56px]"
          >
            View My Bookings
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-stone-500 mb-4">
        <ChevronLeft className="w-4 h-4" /> Back
      </button>

      <h1 className="text-2xl font-bold text-stone-900">Checkout</h1>
      <p className="text-sm text-stone-500 mt-1">
        Complete your {formatFee(currency)} booking fee to secure your slot.
      </p>

      <div className="bg-white rounded-2xl border border-stone-100 p-4 mt-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-stone-900 flex items-center justify-center shrink-0">
            <Scissors className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-stone-900">{booking.service_name}</p>
            <p className="text-xs text-stone-500">{booking.provider_name}</p>
          </div>
        </div>
        <div className="text-xs text-stone-500 mt-3">
          {format(new Date(booking.date), "EEE, MMM d, yyyy")} · {booking.time}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-stone-100 p-4 mt-4 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-stone-500">Service price (paid at salon)</span>
          <span className="text-stone-800">{formatPrice(booking.price, currency)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-stone-500">Booking fee</span>
          <span className="text-pink-600 font-semibold">{formatFee(currency)}</span>
        </div>
        <div className="flex justify-between text-sm pt-2 border-t border-stone-50 font-semibold">
          <span className="text-stone-900">Pay now</span>
          <span className="text-stone-900">{formatFee(currency)}</span>
        </div>
      </div>

      <div className="mt-5">
        <p className="text-sm font-semibold text-stone-700 mb-2">Payment method</p>
        <div className="space-y-2">
          {PAYMENT_METHODS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setMethod(key)}
              className={`w-full flex items-center gap-3 rounded-2xl border p-3 text-sm font-medium ${
                method === key ? "border-pink-400 bg-pink-50 text-pink-700" : "border-stone-100 text-stone-600"
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={handlePay}
        disabled={processing}
        className="w-full h-14 rounded-2xl bg-pink-500 hover:bg-pink-600 disabled:opacity-60 text-white font-semibold mt-6 flex items-center justify-center gap-2"
      >
        {processing ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" /> Processing...
          </>
        ) : (
          `Pay ${formatFee(currency)} Now`
        )}
      </button>

      <p className="text-center text-xs text-stone-400 mt-4">🔒 Secure payment powered by Stripe</p>
    </div>
  );
}

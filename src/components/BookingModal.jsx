import { useMemo, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { addDays, format } from "date-fns";
import { Clock, Store, Home, MapPin } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/currency";
import { useCurrency } from "@/contexts/CurrencyContext";
import { Booking } from "@/api/entities";
import { useAuth } from "@/contexts/AuthContext";

const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export function BookingModal({ open, onOpenChange, provider }) {
  if (!provider) return null;
  const { user } = useAuth();
  const { currency } = useCurrency();
  const navigate = useNavigate();

  const [service, setService] = useState(null);
  const [location, setLocation] = useState("salon");
  const [address, setAddress] = useState("");
  const [addressSuggestions, setAddressSuggestions] = useState([]);
  const [shareLocation, setShareLocation] = useState(false);
  const [date, setDate] = useState(null);
  const [time, setTime] = useState(null);
  const [existingBookings, setExistingBookings] = useState([]);
  const [creating, setCreating] = useState(false);

  const days = useMemo(() => Array.from({ length: 14 }, (_, i) => addDays(new Date(), i)), []);

  useEffect(() => {
    try {
      const list = JSON.parse(localStorage.getItem("gb_address_suggestions") || "[]");
      setAddressSuggestions(list);
    } catch {}
  }, []);

  const availableSlotForDay = (d) => {
    const key = DAY_KEYS[d.getDay()];
    return provider.available_slots?.find((s) => s.day === key);
  };

  const timeSlots = useMemo(() => {
    if (!date || !service) return [];
    const slot = availableSlotForDay(date);
    if (!slot || !slot.start_time || !slot.end_time) return [];
    const [startH, startM] = slot.start_time.split(":").map(Number);
    const [endH, endM] = slot.end_time.split(":").map(Number);
    const startMinutes = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;
    const step = service.duration_minutes || 30;
    const slots = [];
    for (let m = startMinutes; m + step <= endMinutes; m += step) {
      const h = Math.floor(m / 60);
      const mm = m % 60;
      slots.push(`${String(h).padStart(2, "0")}:${String(mm).padStart(2, "0")}`);
    }
    const dateStr = format(date, "yyyy-MM-dd");
    const taken = existingBookings
      .filter((b) => b.date === dateStr && b.status !== "cancelled")
      .map((b) => b.time);
    return slots.map((s) => ({ time: s, taken: taken.includes(s) }));
  }, [date, service, existingBookings]);

  const selectDate = async (d) => {
    setDate(d);
    setTime(null);
    try {
      const bookings = await Booking.filter({ provider_id: provider.id });
      setExistingBookings(bookings);
    } catch (e) {
      setExistingBookings([]);
    }
  };

  const canContinue =
    service && date && time && (location === "salon" || (location === "home" && address.trim()));

  const handleContinue = async () => {
    if (!canContinue) return;
    setCreating(true);
    try {
      let coords = null;
      if (location === "home" && shareLocation && navigator.geolocation) {
        try {
          coords = await new Promise((resolve, reject) =>
            navigator.geolocation.getCurrentPosition(
              (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
              (err) => reject(err),
              { enableHighAccuracy: true, timeout: 5000 }
            )
          );
        } catch (e) {
          // ignore failure to get coords - proceed without them
          coords = null;
        }
      }
      const booking = await Booking.create({
        customer_id: user.id,
        provider_id: provider.id,
        provider_user_id: provider.user_id,
        customer_email: user.email,
        service_name: service.name,
        date: format(date, "yyyy-MM-dd"),
        time,
        duration_minutes: service.duration_minutes,
        price: service.price,
        status: "pending",
        customer_name: user.full_name || user.email,
        provider_name: provider.business_name,
        customer_address: location === "home" ? address : "",
        customer_lat: coords?.lat ?? null,
        customer_lng: coords?.lng ?? null,
        sharing_location: !!coords,
        home_booking: location === "home",
        booking_fee: 2.99,
        fee_currency: currency,
        payment_status: "pending",
        reminder_sent: false,
      });
      // Save address to suggestions for future autofill
      try {
        const key = "gb_address_suggestions";
        const list = JSON.parse(localStorage.getItem(key) || "[]");
        const trimmed = address.trim();
        if (trimmed && !list.includes(trimmed)) {
          list.unshift(trimmed);
          localStorage.setItem(key, JSON.stringify(list.slice(0, 10)));
        }
      } catch {}
      onOpenChange(false);
      navigate(`/checkout/${booking.id}`);
    } finally {
      setCreating(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Book with {provider.business_name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-5">
          <div>
            <p className="text-sm font-semibold text-stone-700 mb-2">Choose a service</p>
            <div className="space-y-2">
              {(provider.services || []).map((s, i) => (
                <button
                  key={i}
                  onClick={() => setService(s)}
                  className={cn(
                    "w-full text-left rounded-2xl border p-3 transition-colors",
                    service?.name === s.name ? "border-pink-400 bg-pink-50" : "border-stone-100"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-stone-900 text-sm">{s.name}</span>
                    <span className="font-semibold text-pink-600 text-sm">{formatPrice(s.price, currency)}</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-stone-500 mt-1">
                    <Clock className="w-3.5 h-3.5" />
                    {s.duration_minutes} min
                  </div>
                </button>
              ))}
            </div>
          </div>

          {provider.offers_home_service && (
            <div>
              <p className="text-sm font-semibold text-stone-700 mb-2">Service location</p>
              <div className="flex gap-2">
                <button
                  onClick={() => setLocation("salon")}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 rounded-2xl border py-3 text-sm font-medium",
                    location === "salon" ? "border-pink-400 bg-pink-50 text-pink-700" : "border-stone-100 text-stone-600"
                  )}
                >
                  <Store className="w-4 h-4" /> Salon
                </button>
                <button
                  onClick={() => setLocation("home")}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 rounded-2xl border py-3 text-sm font-medium",
                    location === "home" ? "border-pink-400 bg-pink-50 text-pink-700" : "border-stone-100 text-stone-600"
                  )}
                >
                  <Home className="w-4 h-4" /> Home
                </button>
              </div>
              {location === "home" && (
                <div className="relative mt-2">
                  <MapPin className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <Input
                    list="address-suggestions"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Enter your address"
                    className="pl-9"
                  />
                  <datalist id="address-suggestions">
                    {(addressSuggestions || []).map((a, i) => (
                      <option key={i} value={a} />
                    ))}
                  </datalist>

                  <div className="flex items-center gap-2 mt-2">
                    <input
                      id="share-location"
                      type="checkbox"
                      checked={shareLocation}
                      onChange={(e) => setShareLocation(e.target.checked)}
                      className="w-4 h-4"
                    />
                    <label htmlFor="share-location" className="text-sm text-stone-600">
                      Share live location with provider
                    </label>
                  </div>
                </div>
              )}
            </div>
          )}

          <div>
            <p className="text-sm font-semibold text-stone-700 mb-2">Pick a date</p>
            <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-1 px-1">
              {days.map((d) => {
                const disabled = !availableSlotForDay(d);
                const selected = date && format(date, "yyyy-MM-dd") === format(d, "yyyy-MM-dd");
                return (
                  <button
                    key={d.toISOString()}
                    disabled={disabled}
                    onClick={() => selectDate(d)}
                    className={cn(
                      "w-16 shrink-0 rounded-2xl py-2 text-center border",
                      disabled && "opacity-30 cursor-not-allowed border-stone-100",
                      !disabled && !selected && "border-stone-100",
                      selected && "bg-pink-500 text-white border-pink-500"
                    )}
                  >
                    <div className="text-[10px] uppercase">{format(d, "EEE")}</div>
                    <div className="text-base font-bold">{format(d, "d")}</div>
                    <div className="text-[10px]">{format(d, "MMM")}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {date && (
            <div>
              <p className="text-sm font-semibold text-stone-700 mb-2">Available times</p>
              {timeSlots.length === 0 ? (
                <p className="text-sm text-stone-400">No times available this day.</p>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {timeSlots.map(({ time: t, taken }) => (
                    <button
                      key={t}
                      disabled={taken}
                      onClick={() => setTime(t)}
                      className={cn(
                        "rounded-xl py-2 text-sm border",
                        taken && "opacity-30 cursor-not-allowed border-stone-100",
                        !taken && time !== t && "border-stone-100",
                        time === t && "bg-pink-500 text-white border-pink-500"
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <button
            disabled={!canContinue || creating}
            onClick={handleContinue}
            className="w-full h-12 rounded-2xl bg-pink-500 hover:bg-pink-600 disabled:opacity-40 text-white font-semibold"
          >
            {creating ? "Creating booking..." : "Continue to Payment"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

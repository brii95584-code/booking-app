import { useCallback, useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { ServiceProvider, Booking } from "@/api/entities";

export function useProvider() {
  const [me, setMe] = useState(null);
  const [provider, setProvider] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const user = await base44.auth.me();
      setMe(user);

      const providers = await ServiceProvider.filter({ user_id: user.id });
      let activeProvider = providers[0] || null;

      if (activeProvider) {
        try {
          const providerBookings = await Booking.filter(
            { provider_id: activeProvider.id },
            "-date"
          );
          setBookings(providerBookings);
        } catch (e) {
          setBookings([]);
        }
      } else {
        setBookings([]);
      }
      setProvider(activeProvider);
    } catch (e) {
      setProvider(null);
      setBookings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { provider, bookings, setBookings, me, loading, refresh };
}

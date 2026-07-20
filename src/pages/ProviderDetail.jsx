import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ChevronLeft, Heart, Scissors, MapPin, Clock, PoundSterling, ChevronRight } from "lucide-react";
import { ServiceProvider, Favorite } from "@/api/entities";
import { useAuth } from "@/contexts/AuthContext";
import { useCurrency } from "@/contexts/CurrencyContext";
import { formatPrice } from "@/lib/currency";
import { BookingModal } from "@/components/BookingModal";

const SPECIALTY_LABEL = {
  barber: "Barber",
  hair_dresser: "Hair Dresser",
  nail_technician: "Nail Technician",
};

const DAY_LABEL = { mon: "Mon", tue: "Tue", wed: "Wed", thu: "Thu", fri: "Fri", sat: "Sat", sun: "Sun" };

export default function ProviderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { currency } = useCurrency();
  const [provider, setProvider] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteId, setFavoriteId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const list = await ServiceProvider.filter({ id });
      setProvider(list[0] || null);
      if (user) {
        const favs = await Favorite.filter({ customer_id: user.id, provider_id: id });
        if (favs[0]) {
          setIsFavorite(true);
          setFavoriteId(favs[0].id);
        }
      }
      setLoading(false);
    }
    load();
  }, [id, user]);

  const toggleFavorite = async () => {
    if (!user) return;
    if (isFavorite && favoriteId) {
      await Favorite.delete(favoriteId);
      setIsFavorite(false);
      setFavoriteId(null);
    } else {
      const fav = await Favorite.create({ customer_id: user.id, provider_id: id });
      setIsFavorite(true);
      setFavoriteId(fav.id);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <div className="w-8 h-8 border-4 border-pink-200 border-t-pink-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!provider) {
    return <div className="text-center py-24 text-stone-400">Provider not found.</div>;
  }

  const minPrice = provider.services?.length ? Math.min(...provider.services.map((s) => s.price)) : null;
  const firstSlot = provider.available_slots?.[0];

  function shuffleArray(arr) {
    if (!arr) return [];
    const out = [...arr];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  const galleryToShow = (() => {
    const imgs = provider.gallery_images || [];
    // if viewer is a provider (owner) show original order; otherwise shuffle
    if (user?.user_type === "provider") return imgs;
    return shuffleArray(imgs);
  })();

  return (
    <div className="max-w-3xl mx-auto pb-28">
      <div className="relative h-56 sm:h-72 bg-gradient-to-br from-pink-100 to-blue-100 overflow-hidden">
        {provider.profile_image && (
          <img src={provider.profile_image} alt={provider.business_name} className="w-full h-full object-cover" />
        )}
        <button
          onClick={() => navigate(-1)}
          className="absolute top-4 left-4 w-10 h-10 rounded-full bg-white/90 backdrop-blur flex items-center justify-center"
        >
          <ChevronLeft className="w-5 h-5 text-stone-700" />
        </button>
        <button
          onClick={toggleFavorite}
          className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/90 backdrop-blur flex items-center justify-center"
        >
          <Heart className={`w-5 h-5 ${isFavorite ? "fill-pink-500 text-pink-500" : "text-stone-500"}`} />
        </button>
      </div>

      <div className="px-4">
        <div className="-mt-6 bg-white rounded-3xl border border-stone-100 p-5 shadow-sm relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-stone-900 flex items-center justify-center shrink-0">
              <Scissors className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-stone-900">{provider.business_name}</h1>
              <div className="flex items-center gap-1 text-sm text-stone-500">
                ⭐ {(provider.rating || 0).toFixed(1)} · {provider.review_count || 0} reviews
              </div>
            </div>
          </div>

          <div className="flex gap-2 mt-3">
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-600">
              {SPECIALTY_LABEL[provider.specialty] || provider.specialty}
            </span>
            {provider.offers_home_service && (
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600">Home</span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 mt-4">
            {provider.location && (
              <div className="flex items-center gap-2 text-sm text-stone-600">
                <MapPin className="w-4 h-4 text-pink-500 shrink-0" />
                <span className="truncate">{provider.location}</span>
              </div>
            )}
            <div className="flex items-center gap-2 text-sm text-stone-600">
              <Scissors className="w-4 h-4 text-blue-500 shrink-0" />
              {provider.services?.length || 0} services
            </div>
            {firstSlot && (
              <div className="flex items-center gap-2 text-sm text-stone-600">
                <Clock className="w-4 h-4 text-purple-500 shrink-0" />
                {firstSlot.start_time}–{firstSlot.end_time}
              </div>
            )}
            {minPrice !== null && (
              <div className="flex items-center gap-2 text-sm text-stone-600">
                <PoundSterling className="w-4 h-4 text-emerald-500 shrink-0" />
                From {formatPrice(minPrice, currency)}
              </div>
            )}
          </div>
        </div>

        {provider.description && (
          <div className="bg-white rounded-3xl border border-stone-100 p-5 mt-4">
            <h3 className="font-bold text-stone-900 mb-2">About</h3>
            <p className="text-sm text-stone-600 leading-relaxed">{provider.description}</p>
          </div>
        )}

          {galleryToShow?.length > 0 && (
            <div className="bg-white rounded-3xl border border-stone-100 p-5 mt-4">
              <h3 className="font-bold text-stone-900 mb-3">Gallery</h3>
              <div className="grid grid-cols-2 gap-2">
                {galleryToShow.map((img, i) => (
                  <div key={i} className="w-full h-36 rounded-xl overflow-hidden">
                    <img src={img} alt={`gallery-${i}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
          )}

        <div className="bg-white rounded-3xl border border-stone-100 p-5 mt-4">
          <h3 className="font-bold text-stone-900 mb-3">Services</h3>
          <div className="space-y-2">
            {(provider.services || []).map((s, i) => (
              <div key={i} className="flex items-center justify-between rounded-2xl bg-stone-50 p-3">
                <div>
                  <p className="text-sm font-medium text-stone-900">{s.name}</p>
                  <p className="text-xs text-stone-500 flex items-center gap-1 mt-0.5">
                    <Clock className="w-3 h-3" /> {s.duration_minutes} min
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-stone-800">{formatPrice(s.price, currency)}</span>
                  <ChevronRight className="w-4 h-4 text-stone-300" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {provider.available_slots?.length > 0 && (
          <div className="bg-white rounded-3xl border border-stone-100 p-5 mt-4">
            <h3 className="font-bold text-stone-900 mb-3">Availability</h3>
            <div className="flex flex-wrap gap-2">
              {provider.available_slots.map((slot, i) => (
                <span key={i} className="text-xs px-3 py-1.5 rounded-full bg-stone-100 text-stone-600">
                  {DAY_LABEL[slot.day]} {slot.start_time}–{slot.end_time}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="fixed bottom-20 md:bottom-4 left-0 right-0 px-4 max-w-3xl mx-auto z-40">
        <button
          onClick={() => setModalOpen(true)}
          className="w-full h-14 rounded-2xl bg-pink-500 hover:bg-pink-600 shadow-lg shadow-pink-500/30 text-white font-semibold"
        >
          Book Now
        </button>
      </div>

      <BookingModal open={modalOpen} onOpenChange={setModalOpen} provider={provider} />
    </div>
  );
}

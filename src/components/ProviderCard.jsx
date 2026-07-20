import { Link } from "react-router-dom";
import { Star, Heart, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/currency";
import { useCurrency } from "@/contexts/CurrencyContext";
import { useAuth } from "@/contexts/AuthContext";

const SPECIALTY_LABEL = {
  barber: "Barber",
  hair_dresser: "Hair Dresser",
  nail_technician: "Nail Technician",
};

export function ProviderCard({ provider, isFavorite, onToggleFavorite, className }) {
  const { currency } = useCurrency();
  const { user } = useAuth();
  const minPrice = provider.services?.length
    ? Math.min(...provider.services.map((s) => s.price))
    : null;

  return (
    <div
      className={cn(
        "bg-white rounded-2xl border border-stone-100 overflow-hidden hover:shadow-lg transition-shadow group",
        className
      )}
    >
      <div className="relative h-40 overflow-hidden bg-gradient-to-br from-pink-100 to-blue-100">
        <Link to={`/providers/${provider.id}`} className="absolute inset-0 block">
          {(() => {
            // customers should see shuffled/gallery images to showcase work
            if ((user && user.user_type !== "provider") || !user) {
              const imgs = provider.gallery_images || [];
              const chosen = imgs.length ? imgs[Math.floor(Math.random() * imgs.length)] : provider.profile_image;
              return (
                chosen && <img src={chosen} alt={provider.business_name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              );
            }
            return (
              provider.profile_image && (
                <img
                  src={provider.profile_image}
                  alt={provider.business_name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              )
            );
          })()}
        </Link>
        <button
          onClick={(e) => {
            e.preventDefault();
            onToggleFavorite?.(provider);
          }}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur flex items-center justify-center z-10"
        >
          <Heart className={cn("w-4 h-4", isFavorite ? "fill-pink-500 text-pink-500" : "text-stone-400")} />
        </button>
      </div>

      <Link to={`/providers/${provider.id}`} className="block p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-bold text-stone-900 truncate">{provider.business_name}</h3>
          <div className="flex items-center gap-1 shrink-0">
            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
            <span className="text-xs font-medium text-stone-700">{(provider.rating || 0).toFixed(1)}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-2">
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-600">
            {SPECIALTY_LABEL[provider.specialty] || provider.specialty}
          </span>
          {provider.offers_home_service && (
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600">Home</span>
          )}
        </div>

        {provider.location && (
          <div className="flex items-center gap-1 mt-2 text-xs text-stone-500">
            <MapPin className="w-3.5 h-3.5" />
            <span className="truncate">{provider.location}</span>
          </div>
        )}

        <div className="flex items-center justify-between mt-3 pt-3 border-t border-stone-50">
          <span className="text-xs text-stone-500">{provider.services?.length || 0} services</span>
          {minPrice !== null && (
            <span className="text-sm font-semibold text-pink-600">From {formatPrice(minPrice, currency)}</span>
          )}
        </div>
      </Link>
    </div>
  );
}

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { Favorite, ServiceProvider } from "@/api/entities";
import { useAuth } from "@/contexts/AuthContext";
import { ProviderCard } from "@/components/ProviderCard";

export default function Favorites() {
  const { user } = useAuth();
  const [providers, setProviders] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!user) return;
      const favs = await Favorite.filter({ customer_id: user.id });
      setFavorites(favs);
      const all = await Promise.all(favs.map((f) => ServiceProvider.filter({ id: f.provider_id })));
      setProviders(all.map((r) => r[0]).filter(Boolean));
      setLoading(false);
    }
    load();
  }, [user]);

  const toggleFavorite = async (provider) => {
    const fav = favorites.find((f) => f.provider_id === provider.id);
    if (fav) {
      await Favorite.delete(fav.id);
      setFavorites((f) => f.filter((x) => x.id !== fav.id));
      setProviders((p) => p.filter((x) => x.id !== provider.id));
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-stone-900">Saved</h1>
        <button className="text-sm font-medium text-pink-600">Edit</button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-pink-200 border-t-pink-500 rounded-full animate-spin" />
        </div>
      ) : providers.length === 0 ? (
        <div className="flex flex-col items-center text-center py-20">
          <div className="w-14 h-14 rounded-full bg-pink-50 flex items-center justify-center mb-4">
            <Heart className="w-7 h-7 text-pink-400" />
          </div>
          <h3 className="font-bold text-stone-900">No saved providers yet</h3>
          <p className="text-sm text-stone-500 mt-1">Tap the heart on any provider to save them here</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {providers.map((p) => (
            <ProviderCard key={p.id} provider={p} isFavorite onToggleFavorite={toggleFavorite} />
          ))}
        </div>
      )}
    </div>
  );
}

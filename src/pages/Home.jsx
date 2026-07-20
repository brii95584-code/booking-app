import { useEffect, useState } from "react";
import { Search, SlidersHorizontal, Sparkles, Scissors, Wind, Hand } from "lucide-react";
import { ServiceProvider, Favorite } from "@/api/entities";
import { useAuth } from "@/contexts/AuthContext";
import { ProviderCard } from "@/components/ProviderCard";
import { NotificationBell } from "@/components/NotificationBell";

const CATEGORIES = [
  { key: "all", label: "All", icon: Sparkles, tile: "bg-pink-50 text-pink-500" },
  { key: "barber", label: "Barbers", icon: Scissors, tile: "bg-blue-50 text-blue-500" },
  { key: "hair_dresser", label: "Hair Dressers", icon: Wind, tile: "bg-purple-50 text-purple-500" },
  { key: "nail_technician", label: "Nail Techs", icon: Hand, tile: "bg-amber-50 text-amber-500" },
];

export default function Home() {
  const { user } = useAuth();
  const [providers, setProviders] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const list = await ServiceProvider.list("-rating", 50);
      setProviders(list);
      if (user) {
        const favs = await Favorite.filter({ customer_id: user.id });
        setFavorites(favs);
      }
      setLoading(false);
    }
    load();
  }, [user]);

  const toggleFavorite = async (provider) => {
    if (!user) return;
    const existing = favorites.find((f) => f.provider_id === provider.id);
    if (existing) {
      await Favorite.delete(existing.id);
      setFavorites((f) => f.filter((x) => x.id !== existing.id));
    } else {
      const fav = await Favorite.create({ customer_id: user.id, provider_id: provider.id });
      setFavorites((f) => [...f, fav]);
    }
  };

  const isFavorite = (providerId) => favorites.some((f) => f.provider_id === providerId);

  const filtered = providers.filter((p) => {
    const matchesCategory = category === "all" || p.specialty === category;
    const matchesSearch =
      !search ||
      p.business_name?.toLowerCase().includes(search.toLowerCase()) ||
      p.location?.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const topRated = [...providers].sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 8);
  const firstName = (user?.full_name || user?.email || "there").split(" ")[0].split("@")[0];

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-sm text-stone-500">Hi {firstName} 👋</p>
          <h1 className="text-2xl font-bold text-stone-900 tracking-tight">Discover</h1>
        </div>
        <NotificationBell userType="customer" />
      </div>

      <div className="flex gap-2 mb-6">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search for services, salons, specialists..."
            className="w-full rounded-2xl bg-stone-100 py-3.5 pl-11 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300 focus:bg-white"
          />
        </div>
        <button className="w-12 h-12 rounded-2xl bg-pink-500 flex items-center justify-center shrink-0">
          <SlidersHorizontal className="w-5 h-5 text-white" />
        </button>
      </div>

      <div className="flex gap-4 mb-8">
        {CATEGORIES.map(({ key, label, icon: Icon, tile }) => (
          <button key={key} onClick={() => setCategory(key)} className="flex flex-col items-center gap-1.5">
            <div
              className={`w-14 h-14 rounded-2xl flex items-center justify-center ${tile} ${
                category === key ? "ring-2 ring-pink-400 ring-offset-2" : ""
              }`}
            >
              <Icon className="w-6 h-6" />
            </div>
            <span className="text-[11px] text-stone-600">{label}</span>
          </button>
        ))}
      </div>

      <div className="rounded-3xl bg-gradient-to-br from-pink-500 to-rose-400 p-6 text-white relative overflow-hidden mb-8">
        <Sparkles className="w-36 h-36 text-white/20 absolute -right-6 -bottom-6" />
        <div className="relative z-10 max-w-xs">
          <h2 className="text-xl font-bold mb-1">Look your best, Feel your best ✨</h2>
          <p className="text-sm text-white/90 mb-4">Book top-rated professionals near you</p>
          <button className="bg-white text-pink-600 text-sm font-semibold px-4 py-2 rounded-xl">
            Explore Now
          </button>
        </div>
      </div>

      {!loading && topRated.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-bold text-stone-900">Top Rated Near You</h3>
            <button className="text-sm text-pink-600 font-medium">See all</button>
          </div>
          <div className="flex gap-4 overflow-x-auto no-scrollbar snap-x -mx-4 px-4">
            {topRated.map((p) => (
              <ProviderCard
                key={p.id}
                provider={p}
                isFavorite={isFavorite(p.id)}
                onToggleFavorite={toggleFavorite}
                className="min-w-[260px] max-w-[260px] snap-start"
              />
            ))}
          </div>
        </div>
      )}

      <div>
        <h3 className="text-lg font-bold text-stone-900 mb-3">All Salons</h3>
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-4 border-pink-200 border-t-pink-500 rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <p className="text-sm text-stone-400 py-8 text-center">No salons found.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((p) => (
              <ProviderCard key={p.id} provider={p} isFavorite={isFavorite(p.id)} onToggleFavorite={toggleFavorite} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

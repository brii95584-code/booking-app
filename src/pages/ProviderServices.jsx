import { Link } from "react-router-dom";
import { Plus, Scissors, Clock, PoundSterling, Trash2 } from "lucide-react";
import { useProvider } from "@/hooks/useProvider";
import { ServiceProvider } from "@/api/entities";

const cardBase = "bg-white rounded-3xl border border-[#FCE7F3] shadow-sm";

export default function ProviderServices() {
  const { provider, refresh, loading } = useProvider();

  const deleteService = async (index) => {
    if (!provider) return;
    const next = provider.services.filter((_, i) => i !== index);
    await ServiceProvider.update(provider.id, { services: next });
    refresh();
  };

  return (
    <div className="min-h-screen bg-luxcream px-4 py-6">
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-2xl font-bold text-luxbrown">Services</h1>
        <Link
          to="/provider/add-service"
          className="w-11 h-11 rounded-2xl bg-luxbrown flex items-center justify-center"
        >
          <Plus className="w-5 h-5 text-white" />
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-9 h-9 border-4 border-luxgold border-t-luxbrown rounded-full animate-spin" />
        </div>
      ) : !provider?.services?.length ? (
        <div className="flex flex-col items-center text-center py-16">
          <div className="w-14 h-14 rounded-full bg-luxgold-soft flex items-center justify-center mb-3">
            <Scissors className="w-7 h-7 text-luxbrown" />
          </div>
          <Link to="/provider/add-service" className="text-sm font-semibold text-luxbrown">
            Add Service
          </Link>
        </div>
      ) : (
        <div className="space-y-2">
          {provider.services.map((s, i) => (
            <div key={i} className={`${cardBase} p-4 flex items-center gap-3`}>
              <div className="w-11 h-11 rounded-xl bg-luxgold-soft flex items-center justify-center shrink-0">
                <Scissors className="w-5 h-5 text-luxbrown" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-luxbrown text-sm truncate">{s.name}</p>
                <div className="flex items-center gap-3 text-xs text-stone-500 mt-0.5">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {s.duration_minutes} min
                  </span>
                  <span className="flex items-center gap-1">
                    <PoundSterling className="w-3 h-3" /> {s.price}
                  </span>
                </div>
              </div>
              <button onClick={() => deleteService(i)} className="text-red-400 shrink-0">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

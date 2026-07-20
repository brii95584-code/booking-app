import { useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { useProvider } from "@/hooks/useProvider";
import { ServiceProvider } from "@/api/entities";
import { useState, useEffect } from "react";
import { toast } from "@/components/ui/use-toast";

export default function ProviderBookingSettings() {
  const navigate = useNavigate();
  const { provider, refresh } = useProvider();
  const [buffer, setBuffer] = useState(15);
  const [leadHours, setLeadHours] = useState(2);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const settings = provider?.booking_settings || {};
    setBuffer(settings.buffer_mins ?? 15);
    setLeadHours(settings.lead_hours ?? 2);
  }, [provider]);

  const handleSave = async () => {
    if (!provider) return;
    setSaving(true);
    try {
      await ServiceProvider.update(provider.id, { booking_settings: { buffer_mins: Number(buffer), lead_hours: Number(leadHours) } });
      await refresh();
      toast({ title: "Saved", description: "Booking settings updated" });
    } catch (err) {
      toast({ title: "Error", description: err.message || "Save failed", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-luxcream px-4 py-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-stone-500 mb-4">
        <ChevronLeft className="w-4 h-4" /> Booking Settings
      </button>

      <div className="bg-white rounded-2xl p-4 border border-stone-100">
        <p className="font-semibold text-stone-800 mb-2">Booking Settings</p>
        <p className="text-sm text-stone-500 mb-4">Control buffer times, lead time, and booking window.</p>
        <div className="space-y-3">
          <label className="flex items-center gap-2">Buffer time (mins)
            <input type="number" value={buffer} onChange={(e) => setBuffer(e.target.value)} className="ml-2 rounded-xl border px-3 py-2 w-24" />
          </label>
          <label className="flex items-center gap-2">Minimum lead time (hours)
            <input type="number" value={leadHours} onChange={(e) => setLeadHours(e.target.value)} className="ml-2 rounded-xl border px-3 py-2 w-24" />
          </label>
        </div>
        <div className="mt-4">
          <button onClick={handleSave} disabled={saving} className="rounded-2xl bg-pink-500 text-white px-4 py-2">{saving?"Saving...":"Save booking settings"}</button>
        </div>
      </div>
    </div>
  );
}

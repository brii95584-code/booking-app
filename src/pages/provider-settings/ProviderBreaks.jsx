import { useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { useProvider } from "@/hooks/useProvider";
import { ServiceProvider } from "@/api/entities";
import { useState, useEffect } from "react";
import { toast } from "@/components/ui/use-toast";

export default function ProviderBreaks() {
  const navigate = useNavigate();
  const { provider, refresh } = useProvider();
  const [enabled, setEnabled] = useState(false);
  const [from, setFrom] = useState("12:00");
  const [to, setTo] = useState("13:00");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const b = provider?.break_time || {};
    setEnabled(!!b.enabled);
    setFrom(b.from || "12:00");
    setTo(b.to || "13:00");
  }, [provider]);

  const handleSave = async () => {
    if (!provider) return;
    setSaving(true);
    try {
      await ServiceProvider.update(provider.id, { break_time: { enabled, from, to } });
      await refresh();
      toast({ title: "Saved", description: "Break time updated" });
    } catch (err) {
      toast({ title: "Error", description: err.message || "Save failed", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-luxcream px-4 py-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-stone-500 mb-4">
        <ChevronLeft className="w-4 h-4" /> Break Time
      </button>

      <div className="bg-white rounded-2xl p-4 border border-stone-100">
        <p className="font-semibold text-stone-800 mb-2">Break Time</p>
        <p className="text-sm text-stone-500 mb-4">Manage recurring breaks or temporary closures during the day.</p>
        <div className="space-y-3">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} /> Enable daily break from
            <input type="time" value={from} onChange={(e) => setFrom(e.target.value)} className="ml-2 rounded-xl border px-3 py-2" />
            to
            <input type="time" value={to} onChange={(e) => setTo(e.target.value)} className="ml-2 rounded-xl border px-3 py-2" />
          </label>
        </div>
        <div className="mt-4">
          <button onClick={handleSave} disabled={saving} className="rounded-2xl bg-pink-500 text-white px-4 py-2">{saving?"Saving...":"Save break"}</button>
        </div>
      </div>
    </div>
  );
}

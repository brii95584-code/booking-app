import { useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { useProvider } from "@/hooks/useProvider";
import { ServiceProvider } from "@/api/entities";
import { useState, useEffect } from "react";
import { toast } from "@/components/ui/use-toast";

export default function ProviderDaysOff() {
  const navigate = useNavigate();
  const { provider, refresh } = useProvider();
  const [date, setDate] = useState("");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDate("");
    setReason("");
  }, [provider]);

  const addDayOff = async () => {
    if (!provider || !date) return;
    setSaving(true);
    try {
      const days = provider.days_off || [];
      const next = [...days, { date, reason }];
      await ServiceProvider.update(provider.id, { days_off: next });
      await refresh();
      setDate("");
      setReason("");
      toast({ title: "Added", description: "Day off added" });
    } catch (err) {
      toast({ title: "Error", description: err.message || "Add failed", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-luxcream px-4 py-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-stone-500 mb-4">
        <ChevronLeft className="w-4 h-4" /> Days Off
      </button>

      <div className="bg-white rounded-2xl p-4 border border-stone-100">
        <p className="font-semibold text-stone-800 mb-2">Days Off</p>
        <p className="text-sm text-stone-500 mb-4">Add holidays and one-off closures.</p>
        <div className="space-y-3">
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="rounded-xl border px-3 py-2" />
          <input type="text" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason (optional)" className="rounded-xl border px-3 py-2" />
        </div>
        <div className="mt-4">
          <button onClick={addDayOff} disabled={saving} className="rounded-2xl bg-pink-500 text-white px-4 py-2">{saving?"Adding...":"Add day off"}</button>
        </div>
      </div>
    </div>
  );
}

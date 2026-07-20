import { useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { useProvider } from "@/hooks/useProvider";
import { ServiceProvider } from "@/api/entities";
import { useState, useEffect } from "react";
import { toast } from "@/components/ui/use-toast";

export default function ProviderCancellationPolicy() {
  const navigate = useNavigate();
  const { provider, refresh } = useProvider();
  const [policy, setPolicy] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setPolicy(provider?.cancellation_policy || "");
  }, [provider]);

  const handleSave = async () => {
    if (!provider) return;
    setSaving(true);
    try {
      await ServiceProvider.update(provider.id, { cancellation_policy: policy });
      await refresh();
      toast({ title: "Saved", description: "Cancellation policy updated" });
    } catch (err) {
      toast({ title: "Error", description: err.message || "Save failed", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-luxcream px-4 py-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-stone-500 mb-4">
        <ChevronLeft className="w-4 h-4" /> Cancellation Policy
      </button>

      <div className="bg-white rounded-2xl p-4 border border-stone-100">
        <p className="font-semibold text-stone-800 mb-2">Cancellation Policy</p>
        <p className="text-sm text-stone-500 mb-4">Set how you handle cancellations and refunds.</p>
        <Textarea value={policy} onChange={(e) => setPolicy(e.target.value)} placeholder="E.g. Full refund if cancelled 24+ hours before appointment" />
        <div className="mt-4">
          <button onClick={handleSave} disabled={saving} className="rounded-2xl bg-pink-500 text-white px-4 py-2">{saving?"Saving...":"Save policy"}</button>
        </div>
      </div>
    </div>
  );
}

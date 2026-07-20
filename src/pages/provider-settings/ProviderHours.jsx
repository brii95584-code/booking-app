import { useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { useProvider } from "@/hooks/useProvider";
import { ServiceProvider } from "@/api/entities";
import { useState, useEffect } from "react";
import { toast } from "@/components/ui/use-toast";

export default function ProviderHours() {
  const navigate = useNavigate();
  const { provider, refresh } = useProvider();
  const [hoursText, setHoursText] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setHoursText(provider?.business_hours || "");
  }, [provider]);

  const handleSave = async () => {
    if (!provider) return;
    setSaving(true);
    try {
      await ServiceProvider.update(provider.id, { business_hours: hoursText });
      await refresh();
      toast({ title: "Saved", description: "Business hours updated" });
    } catch (err) {
      toast({ title: "Error", description: err.message || "Save failed", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-luxcream px-4 py-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-stone-500 mb-4">
        <ChevronLeft className="w-4 h-4" /> Business Hours
      </button>

      <div className="bg-white rounded-2xl p-4 border border-stone-100">
        <p className="font-semibold text-stone-800 mb-2">Business Hours</p>
        <p className="text-sm text-stone-500 mb-4">Set your weekly opening hours. Use simple text or JSON for ranges.</p>
        <textarea value={hoursText} onChange={(e) => setHoursText(e.target.value)} className="w-full rounded-xl border px-3 py-2 h-32" />
        <div className="mt-4">
          <button onClick={handleSave} disabled={saving} className="rounded-2xl bg-pink-500 text-white px-4 py-2">
            {saving ? "Saving..." : "Save hours"}
          </button>
        </div>
      </div>
    </div>
  );
}

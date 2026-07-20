import { useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { useProvider } from "@/hooks/useProvider";
import { ServiceProvider } from "@/api/entities";
import { useState, useEffect } from "react";
import { toast } from "@/components/ui/use-toast";

export default function ProviderNotificationSettings() {
  const navigate = useNavigate();
  const { provider, refresh } = useProvider();
  const [bookingReminders, setBookingReminders] = useState(true);
  const [newBookingAlerts, setNewBookingAlerts] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const s = provider?.notification_settings || {};
    setBookingReminders(s.bookingReminders ?? true);
    setNewBookingAlerts(s.newBookingAlerts ?? true);
  }, [provider]);

  const handleSave = async () => {
    if (!provider) return;
    setSaving(true);
    try {
      await ServiceProvider.update(provider.id, { notification_settings: { bookingReminders, newBookingAlerts } });
      await refresh();
      toast({ title: "Saved", description: "Notification settings updated" });
    } catch (err) {
      toast({ title: "Error", description: err.message || "Save failed", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-luxcream px-4 py-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-stone-500 mb-4">
        <ChevronLeft className="w-4 h-4" /> Notification Settings
      </button>

      <div className="bg-white rounded-2xl p-4 border border-stone-100">
        <p className="font-semibold text-stone-800 mb-2">Notification Settings</p>
        <p className="text-sm text-stone-500 mb-4">Choose what alerts you receive.</p>
        <div className="space-y-3">
          <label className="flex items-center justify-between">
            <span>Booking reminders</span>
            <input type="checkbox" checked={bookingReminders} onChange={(e) => setBookingReminders(e.target.checked)} />
          </label>
          <label className="flex items-center justify-between">
            <span>New booking alerts</span>
            <input type="checkbox" checked={newBookingAlerts} onChange={(e) => setNewBookingAlerts(e.target.checked)} />
          </label>
        </div>
        <div className="mt-4">
          <button onClick={handleSave} disabled={saving} className="rounded-2xl bg-pink-500 text-white px-4 py-2">{saving?"Saving...":"Save notifications"}</button>
        </div>
      </div>
    </div>
  );
}

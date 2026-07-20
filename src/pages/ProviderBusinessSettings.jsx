import { useNavigate } from "react-router-dom";
import { ChevronLeft, Clock, Coffee, CalendarOff, Settings, FileText, Bell, ChevronRight } from "lucide-react";

const cardBase = "bg-white rounded-3xl border border-[#FCE7F3] shadow-sm";

const ROWS = [
  { icon: Clock, label: "Business Hours", sub: "Set your working hours", path: "hours" },
  { icon: Coffee, label: "Break Time", sub: "Manage your breaks", path: "breaks" },
  { icon: CalendarOff, label: "Days Off", sub: "Holidays and time off", path: "days-off" },
  { icon: Settings, label: "Booking Settings", sub: "Buffer time, lead time", path: "booking" },
  { icon: FileText, label: "Cancellation Policy", sub: "Set your policy", path: "cancellation" },
  { icon: Bell, label: "Notification Settings", sub: "Alerts and reminders", path: "notifications" },
];

export default function ProviderBusinessSettings() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-luxcream px-4 py-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-stone-500 mb-4">
        <ChevronLeft className="w-4 h-4" /> Business Settings
      </button>

      <div className={`${cardBase} divide-y divide-[#FDF2F8]`}>
        {ROWS.map(({ icon: Icon, label, sub, path }) => (
          <button key={label} onClick={() => navigate(`/provider/settings/${path}`)} className="w-full p-4 flex items-center gap-3 text-left">
            <div className="w-10 h-10 rounded-xl bg-luxgold-soft flex items-center justify-center shrink-0">
              <Icon className="w-4 h-4 text-luxbrown" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-luxbrown">{label}</p>
              <p className="text-xs text-stone-400">{sub}</p>
            </div>
            <ChevronRight className="w-4 h-4 text-stone-300" />
          </button>
        ))}
      </div>
    </div>
  );
}

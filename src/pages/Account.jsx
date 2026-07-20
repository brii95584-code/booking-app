import { useEffect, useState } from "react";
import { User, CreditCard, MapPin, Bell, HelpCircle, Settings as SettingsIcon, LogOut, ChevronRight, Camera, Sparkles } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";

const MENU = [
  { icon: User, label: "Profile Information", sub: "Name, photo, contact details" },
  { icon: CreditCard, label: "Payment Methods", sub: "Choose your preferred option" },
  { icon: MapPin, label: "Addresses", sub: "Manage saved addresses" },
  { icon: Bell, label: "Notifications", sub: "Alerts and reminders" },
  { icon: HelpCircle, label: "Help & Support", sub: "FAQs and contact us" },
  { icon: SettingsIcon, label: "Settings", sub: "App preferences" },
];

const LONDON_CITIES = ["Sheffield", "Leicester", "Manchester", "Rotherham", "Birmingham", "Leeds", "Liverpool", "Bradford", "Derby"];
const PAYMENT_OPTIONS = [
  { id: "google-pay", label: "Google Pay", description: "Fast checkout with your Google wallet" },
  { id: "apple-pay", label: "Apple Pay", description: "Use Apple Pay for quick secure payments" },
  { id: "credit-card", label: "Credit / Debit Card", description: "Save a card for future bookings" },
];
const PHONE_COUNTRY_CODES = [
  { code: "+44", country: "UK", flag: "🇬🇧" },
  { code: "+1", country: "US", flag: "🇺🇸" },
  { code: "+91", country: "IN", flag: "🇮🇳" },
];
const STORAGE_KEY = "STYLO-account-preferences";

function createInitialProfile(user) {
  return {
    fullName: user?.full_name || "Jamie Customer",
    email: user?.email || "customer@example.com",
    phone: "",
    bio: "Loves convenient home care bookings and flexible scheduling.",
    addressLine1: "",
    city: "Manchester",
    postcode: "",
    photoPreview: "",
  };
}

function createInitialPreferences() {
  return {
    notifications: {
      bookingReminders: true,
      promotions: true,
      serviceUpdates: true,
      smsAlerts: false,
    },
    support: {
      topic: "Booking issue",
      message: "",
    },
    settings: {
      language: "English",
      defaultCity: "Manchester",
      bookingWindow: "Same day",
    },
  };
}

export default function Account() {
  const { user } = useAuth();
  const [activeSection, setActiveSection] = useState(null);
  const [profile, setProfile] = useState(() => createInitialProfile(user));
  const [phoneCountryCode, setPhoneCountryCode] = useState("+44");
  const [paymentMethod, setPaymentMethod] = useState("credit-card");
  const [address, setAddress] = useState({ line1: "", city: "Manchester", postcode: "" });
  const [preferences, setPreferences] = useState(() => createInitialPreferences());
  const [saveMessage, setSaveMessage] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setProfile((prev) => ({ ...prev, ...(parsed.profile || {}) }));
        setPhoneCountryCode(parsed.phoneCountryCode || "+44");
        setPaymentMethod(parsed.paymentMethod || "credit-card");
        setAddress(parsed.address || { line1: "", city: "Manchester", postcode: "" });
        setPreferences((prev) => ({ ...prev, ...(parsed.preferences || {}) }));
        return;
      } catch {
        // Ignore invalid storage and fall back to defaults.
      }
    }

    setProfile((prev) => ({
      ...prev,
      fullName: user?.full_name || prev.fullName || "Jamie Customer",
      email: user?.email || prev.email || "customer@example.com",
    }));
  }, [user]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        profile,
        phoneCountryCode,
        paymentMethod,
        address,
        preferences,
      })
    );
  }, [profile, phoneCountryCode, paymentMethod, address, preferences]);

  const name = profile.fullName || user?.full_name || "Jamie Customer";
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handlePhotoUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setProfile((prev) => ({ ...prev, photoPreview: reader.result || "" }));
    };
    reader.readAsDataURL(file);
  };

  const toggleSection = (label) => {
    setActiveSection((current) => (current === label ? null : label));
    setSaveMessage("");
  };

  return (
    <div className="max-w-md mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-stone-900">Account</h1>
      <p className="text-sm text-stone-500 mt-1 mb-6">Manage your details and booking preferences for London services</p>

      <div className="rounded-3xl bg-gradient-to-br from-pink-500 to-blue-500 p-6 text-white shadow-lg shadow-pink-500/20">
        <div className="flex items-center gap-4">
          <label className="relative cursor-pointer">
            <div className="w-16 h-16 rounded-full bg-white/25 flex items-center justify-center text-xl font-bold overflow-hidden border-2 border-white/70">
              {profile.photoPreview ? (
                <img src={profile.photoPreview} alt="Profile preview" className="h-full w-full object-cover" />
              ) : (
                initials
              )}
            </div>
            <div className="absolute -bottom-1 -right-1 rounded-full bg-white p-1.5 shadow-sm">
              <Camera className="w-3.5 h-3.5 text-stone-700" />
            </div>
            <input type="file" accept="image/*" className="sr-only" onChange={handlePhotoUpload} />
          </label>
          <div>
            <p className="font-bold">{name}</p>
            <p className="text-sm text-white/80">{profile.email}</p>
            <span className="inline-block mt-1 text-[11px] px-2 py-0.5 rounded-full bg-white/20">Customer</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-stone-100 mt-5 divide-y divide-stone-50">
        {MENU.map(({ icon: Icon, label, sub }) => {
          const isOpen = activeSection === label;
          return (
            <div key={label}>
              <button
                type="button"
                onClick={() => toggleSection(label)}
                className="w-full p-4 flex items-center gap-3 text-left hover:bg-stone-50"
              >
                <div className="w-10 h-10 rounded-xl bg-stone-100 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-stone-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-stone-800">{label}</p>
                  <p className="text-xs text-stone-400">{sub}</p>
                </div>
                <ChevronRight className={`w-4 h-4 text-stone-300 transition-transform ${isOpen ? "rotate-90" : ""}`} />
              </button>

              {isOpen && (
                <div className="border-t border-stone-100 bg-stone-50/70 p-4">
                  {label === "Profile Information" && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm text-stone-600">
                        <Sparkles className="w-4 h-4 text-pink-500" />
                        Add your preferred contact details and profile summary.
                      </div>
                      <Input
                        value={profile.fullName}
                        onChange={(event) => setProfile((prev) => ({ ...prev, fullName: event.target.value }))}
                        placeholder="Full name"
                      />
                      <Input
                        value={profile.email}
                        onChange={(event) => setProfile((prev) => ({ ...prev, email: event.target.value }))}
                        placeholder="Email"
                        type="email"
                      />
                      <div className="flex items-center gap-2">
                        <select
                          value={phoneCountryCode}
                          onChange={(event) => setPhoneCountryCode(event.target.value)}
                          className="rounded-2xl border border-stone-200 bg-white px-3 py-3 text-sm text-stone-700 outline-none focus:ring-2 focus:ring-pink-300"
                        >
                          {PHONE_COUNTRY_CODES.map((option) => (
                            <option key={option.code} value={option.code}>
                              {option.flag} {option.code} ({option.country})
                            </option>
                          ))}
                        </select>
                        <Input
                          value={profile.phone}
                          onChange={(event) => setProfile((prev) => ({ ...prev, phone: event.target.value }))}
                          placeholder="Phone number"
                          type="tel"
                        />
                      </div>
                      <textarea
                        value={profile.bio}
                        onChange={(event) => setProfile((prev) => ({ ...prev, bio: event.target.value }))}
                        placeholder="Short intro"
                        className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700 outline-none focus:ring-2 focus:ring-pink-300"
                        rows={3}
                      />
                      <button
                        type="button"
                        onClick={() => setSaveMessage("Profile updated successfully")}
                        className="w-full rounded-2xl bg-pink-500 px-4 py-2.5 text-sm font-semibold text-white"
                      >
                        Save profile
                      </button>
                    </div>
                  )}

                  {label === "Payment Methods" && (
                    <div className="space-y-3">
                      <div className="text-sm text-stone-600">
                        Choose how you would like to pay for future bookings. These are ready to connect to real payment APIs later.
                      </div>
                      {PAYMENT_OPTIONS.map((option) => {
                        const isSelected = paymentMethod === option.id;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => {
                              setPaymentMethod(option.id);
                              setSaveMessage(`${option.label} selected`);
                            }}
                            className={`w-full rounded-2xl border p-3 text-left transition ${
                              isSelected ? "border-pink-400 bg-pink-50" : "border-stone-200 bg-white"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <p className="text-sm font-semibold text-stone-800">{option.label}</p>
                              {isSelected && <span className="text-xs rounded-full bg-pink-500 px-2 py-0.5 text-white">Preferred</span>}
                            </div>
                            <p className="mt-1 text-xs text-stone-500">{option.description}</p>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {label === "Addresses" && (
                    <div className="space-y-3">
                      <div className="rounded-2xl border border-stone-200 bg-white p-3 text-sm text-stone-600">
                        We are preparing London-first delivery coverage for Sheffield, Leicester, Manchester, Rotherham, Birmingham, Leeds, Liverpool, Bradford, and Derby.
                      </div>
                      <Input
                        value={address.line1}
                        onChange={(event) => setAddress((prev) => ({ ...prev, line1: event.target.value }))}
                        placeholder="Address line 1"
                      />
                      <select
                        value={address.city}
                        onChange={(event) => setAddress((prev) => ({ ...prev, city: event.target.value }))}
                        className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700 outline-none focus:ring-2 focus:ring-pink-300"
                      >
                        {LONDON_CITIES.map((city) => (
                          <option key={city} value={city}>
                            {city}
                          </option>
                        ))}
                      </select>
                      <Input
                        value={address.postcode}
                        onChange={(event) => setAddress((prev) => ({ ...prev, postcode: event.target.value }))}
                        placeholder="Postcode"
                      />
                      <button
                        type="button"
                        onClick={() => setSaveMessage("Address saved")}
                        className="w-full rounded-2xl bg-pink-500 px-4 py-2.5 text-sm font-semibold text-white"
                      >
                        Save address
                      </button>
                    </div>
                  )}

                  {label === "Notifications" && (
                    <div className="space-y-3">
                      <div className="rounded-2xl border border-stone-200 bg-white p-3 text-sm text-stone-600">
                        Choose what updates you want to receive about your bookings and local services.
                      </div>
                      {[
                        { key: "bookingReminders", label: "Booking reminders" },
                        { key: "promotions", label: "Promotions and offers" },
                        { key: "serviceUpdates", label: "Service updates" },
                        { key: "smsAlerts", label: "SMS alerts" },
                      ].map((item) => (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() =>
                            setPreferences((prev) => ({
                              ...prev,
                              notifications: {
                                ...prev.notifications,
                                [item.key]: !prev.notifications[item.key],
                              },
                            }))
                          }
                          className={`flex w-full items-center justify-between rounded-2xl border px-3 py-3 text-left text-sm transition ${
                            preferences.notifications[item.key]
                              ? "border-pink-200 bg-pink-50 text-stone-800"
                              : "border-stone-200 bg-white text-stone-600"
                          }`}
                        >
                          <span>{item.label}</span>
                          <span className={`rounded-full px-2 py-0.5 text-xs ${preferences.notifications[item.key] ? "bg-pink-500 text-white" : "bg-stone-100 text-stone-600"}`}>
                            {preferences.notifications[item.key] ? "On" : "Off"}
                          </span>
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => setSaveMessage("Notification preferences updated")}
                        className="w-full rounded-2xl bg-pink-500 px-4 py-2.5 text-sm font-semibold text-white"
                      >
                        Save notifications
                      </button>
                    </div>
                  )}

                  {label === "Help & Support" && (
                    <div className="space-y-3">
                      <div className="rounded-2xl border border-stone-200 bg-white p-3 text-sm text-stone-600">
                        Need help with a booking or account change? Send us a message and we will follow up soon.
                      </div>
                      <select
                        value={preferences.support.topic}
                        onChange={(event) =>
                          setPreferences((prev) => ({
                            ...prev,
                            support: { ...prev.support, topic: event.target.value },
                          }))
                        }
                        className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700 outline-none focus:ring-2 focus:ring-pink-300"
                      >
                        <option value="Booking issue">Booking issue</option>
                        <option value="Payment concern">Payment concern</option>
                        <option value="Profile update">Profile update</option>
                        <option value="Service question">Service question</option>
                      </select>
                      <textarea
                        value={preferences.support.message}
                        onChange={(event) =>
                          setPreferences((prev) => ({
                            ...prev,
                            support: { ...prev.support, message: event.target.value },
                          }))
                        }
                        placeholder="Tell us what you need help with"
                        className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700 outline-none focus:ring-2 focus:ring-pink-300"
                        rows={4}
                      />
                      <button
                        type="button"
                        onClick={() => setSaveMessage("Support request prepared")}
                        className="w-full rounded-2xl bg-pink-500 px-4 py-2.5 text-sm font-semibold text-white"
                      >
                        Send request
                      </button>
                    </div>
                  )}

                  {label === "Settings" && (
                    <div className="space-y-3">
                      <div className="rounded-2xl border border-stone-200 bg-white p-3 text-sm text-stone-600">
                        Set your preferred language, default city, and booking timing for London service requests.
                      </div>
                      <select
                        value={preferences.settings.language}
                        onChange={(event) =>
                          setPreferences((prev) => ({
                            ...prev,
                            settings: { ...prev.settings, language: event.target.value },
                          }))
                        }
                        className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700 outline-none focus:ring-2 focus:ring-pink-300"
                      >
                        <option value="English">English</option>
                        <option value="Arabic">Arabic</option>
                        <option value="French">French</option>
                      </select>
                      <select
                        value={preferences.settings.defaultCity}
                        onChange={(event) =>
                          setPreferences((prev) => ({
                            ...prev,
                            settings: { ...prev.settings, defaultCity: event.target.value },
                          }))
                        }
                        className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700 outline-none focus:ring-2 focus:ring-pink-300"
                      >
                        {LONDON_CITIES.map((city) => (
                          <option key={city} value={city}>
                            {city}
                          </option>
                        ))}
                      </select>
                      <select
                        value={preferences.settings.bookingWindow}
                        onChange={(event) =>
                          setPreferences((prev) => ({
                            ...prev,
                            settings: { ...prev.settings, bookingWindow: event.target.value },
                          }))
                        }
                        className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700 outline-none focus:ring-2 focus:ring-pink-300"
                      >
                        <option value="Same day">Same day</option>
                        <option value="Next day">Next day</option>
                        <option value="Weekend">Weekend</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => setSaveMessage("Settings updated")}
                        className="w-full rounded-2xl bg-pink-500 px-4 py-2.5 text-sm font-semibold text-white"
                      >
                        Save settings
                      </button>
                    </div>
                  )}

                  {saveMessage && <p className="mt-3 text-sm font-medium text-emerald-600">{saveMessage}</p>}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => base44.auth.logout("/")}
        className="w-full mt-5 p-4 rounded-2xl bg-white border border-stone-100 flex items-center gap-3 text-red-500 font-semibold text-sm"
      >
        <LogOut className="w-4 h-4" /> Log Out
      </button>
    </div>
  );
}


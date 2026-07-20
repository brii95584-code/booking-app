import { useEffect, useState } from "react";
import { BellRing, Sparkles, Trash2, ShieldAlert, LogOut, ImagePlus, RefreshCw } from "lucide-react";
import { ANNOUNCEMENT_TYPES, AUDIENCE_OPTIONS, getStoredAnnouncements, removeAnnouncement, saveAnnouncement } from "@/lib/announcements";
import { base44 } from "@/api/base44Client";

const emptyForm = {
  title: "",
  message: "",
  type: "alert",
  audience: "all",
  isActive: true,
  expiresAt: "",
};

const SPLASH_STORAGE_KEY = "STYLO_splash_config";

function readSplashConfig() {
  if (typeof window === "undefined") return { title: "STYLO", subtitle: "Book your next appointment", imageUrl: "" };
  try {
    const raw = window.localStorage.getItem(SPLASH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : { title: "STYLO", subtitle: "Book your next appointment", imageUrl: "" };
  } catch {
    return { title: "STYLO", subtitle: "Book your next appointment", imageUrl: "" };
  }
}

function saveSplashConfig(config) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SPLASH_STORAGE_KEY, JSON.stringify(config));
  window.dispatchEvent(new Event("STYLO:splash-updated"));
}

export default function AdminSettings() {
  const [form, setForm] = useState(emptyForm);
  const [items, setItems] = useState([]);
  const [splashConfig, setSplashConfig] = useState(readSplashConfig());
  const [splashImageFile, setSplashImageFile] = useState(null);

  const loadAnnouncements = () => setItems(getStoredAnnouncements());

  useEffect(() => {
    loadAnnouncements();
    const onUpdate = () => loadAnnouncements();
    window.addEventListener("STYLO:announcements-updated", onUpdate);
    return () => window.removeEventListener("STYLO:announcements-updated", onUpdate);
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.title.trim() || !form.message.trim()) return;

    saveAnnouncement({
      id: `${Date.now()}`,
      title: form.title.trim(),
      message: form.message.trim(),
      type: form.type,
      audience: form.audience,
      isActive: form.isActive,
      expiresAt: form.expiresAt || null,
      createdAt: new Date().toISOString(),
    });

    setForm(emptyForm);
    loadAnnouncements();
  };

  const handleSplashUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const nextConfig = { ...splashConfig, imageUrl: reader.result };
      setSplashConfig(nextConfig);
      saveSplashConfig(nextConfig);
      setSplashImageFile(file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleSplashSave = (event) => {
    event.preventDefault();
    const nextConfig = {
      ...splashConfig,
      title: splashConfig.title?.trim() || "STYLO",
      subtitle: splashConfig.subtitle?.trim() || "Book your next appointment",
    };
    setSplashConfig(nextConfig);
    saveSplashConfig(nextConfig);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-4 rounded-[28px] border border-stone-200/70 bg-white p-6 shadow-sm lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-stone-500">Control panel</p>
            <h1 className="mt-1 text-2xl font-semibold text-stone-900">Run the experience from one place</h1>
            <p className="mt-2 text-sm text-stone-600">
              Manage launches, maintenance, and the splash screen that greets users on app entry.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="rounded-2xl bg-stone-50 px-4 py-3">
              <p className="text-sm text-stone-500">Active messages</p>
              <p className="text-xl font-semibold text-stone-900">{items.filter((item) => item.isActive).length}</p>
            </div>
            <button
              onClick={() => base44.auth.logout("/")}
              className="inline-flex items-center gap-2 rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm font-semibold text-stone-700 transition hover:bg-stone-50"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <form onSubmit={handleSplashSave} className="rounded-[24px] border border-stone-200/70 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <ImagePlus className="h-5 w-5 text-sky-500" />
            <h2 className="text-lg font-semibold text-stone-900">Splash screen</h2>
          </div>
          <p className="mb-4 text-sm text-stone-600">
            Update the opening experience for your app with a fresh headline, subtext, and artwork.
          </p>

          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-stone-700">Title</label>
              <input
                value={splashConfig.title || ""}
                onChange={(event) => setSplashConfig((prev) => ({ ...prev, title: event.target.value }))}
                className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm outline-none focus:border-sky-400 focus:bg-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-stone-700">Subtitle</label>
              <input
                value={splashConfig.subtitle || ""}
                onChange={(event) => setSplashConfig((prev) => ({ ...prev, subtitle: event.target.value }))}
                className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm outline-none focus:border-sky-400 focus:bg-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-stone-700">Upload splash image</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleSplashUpload}
                className="w-full rounded-2xl border border-dashed border-stone-200 bg-stone-50 px-3 py-3 text-sm"
              />
              <p className="mt-2 text-xs text-stone-500">{splashImageFile ? `Selected: ${splashImageFile}` : "PNG, JPG, or WEBP works well."}</p>
            </div>
            {splashConfig.imageUrl ? (
              <div className="rounded-2xl border border-stone-200 bg-stone-50 p-3">
                <p className="mb-2 text-sm font-medium text-stone-700">Preview</p>
                <img src={splashConfig.imageUrl} alt="Splash preview" className="h-28 w-28 rounded-2xl object-cover" />
              </div>
            ) : null}
          </div>

          <button className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-500">
            <RefreshCw className="h-4 w-4" />
            Save splash screen
          </button>
        </form>

        <form onSubmit={handleSubmit} className="rounded-[24px] border border-stone-200/70 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <BellRing className="h-5 w-5 text-amber-500" />
            <h2 className="text-lg font-semibold text-stone-900">Create announcement</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-stone-700">Title</label>
              <input
                value={form.title}
                onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
                className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm outline-none focus:border-amber-400 focus:bg-white"
                placeholder="New app alert"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-stone-700">Message</label>
              <textarea
                value={form.message}
                onChange={(event) => setForm((prev) => ({ ...prev, message: event.target.value }))}
                className="min-h-28 w-full rounded-2xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm outline-none focus:border-amber-400 focus:bg-white"
                placeholder="Share something important with your customers and providers."
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-stone-700">Type</label>
                <select
                  value={form.type}
                  onChange={(event) => setForm((prev) => ({ ...prev, type: event.target.value }))}
                  className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm outline-none focus:border-amber-400 focus:bg-white"
                >
                  {Object.entries(ANNOUNCEMENT_TYPES).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-stone-700">Audience</label>
                <select
                  value={form.audience}
                  onChange={(event) => setForm((prev) => ({ ...prev, audience: event.target.value }))}
                  className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm outline-none focus:border-amber-400 focus:bg-white"
                >
                  {Object.entries(AUDIENCE_OPTIONS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
              <div>
                <label className="mb-1 block text-sm font-medium text-stone-700">Expiry date (optional)</label>
                <input
                  type="datetime-local"
                  value={form.expiresAt}
                  onChange={(event) => setForm((prev) => ({ ...prev, expiresAt: event.target.value }))}
                  className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm outline-none focus:border-amber-400 focus:bg-white"
                />
              </div>

              <label className="flex items-center gap-2 rounded-2xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-700">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(event) => setForm((prev) => ({ ...prev, isActive: event.target.checked }))}
                />
                Active now
              </label>
            </div>
          </div>

          <button className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800">
            <Sparkles className="h-4 w-4" />
            Publish announcement
          </button>
        </form>

        <div className="rounded-[24px] border border-stone-200/70 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-rose-500" />
            <h2 className="text-lg font-semibold text-stone-900">Recent broadcasts</h2>
          </div>

          <div className="space-y-3">
            {items.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-stone-200 bg-stone-50 p-4 text-sm text-stone-500">
                No announcements yet. Publish one to start engaging your audience.
              </div>
            ) : (
              items.map((item) => (
                <div key={item.id} className="rounded-2xl border border-stone-200 bg-stone-50 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-stone-900">{item.title}</p>
                      <p className="mt-1 text-sm text-stone-600">{item.message}</p>
                    </div>
                    <button
                      onClick={() => {
                        removeAnnouncement(item.id);
                        loadAnnouncements();
                      }}
                      className="rounded-full p-2 text-stone-400 transition hover:bg-white hover:text-rose-500"
                      aria-label="Remove announcement"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs">
                    <span className="rounded-full bg-white px-2.5 py-1 text-stone-600">{item.type}</span>
                    <span className="rounded-full bg-white px-2.5 py-1 text-stone-600">{item.audience}</span>
                    <span className="rounded-full bg-white px-2.5 py-1 text-stone-600">{item.isActive ? "Active" : "Paused"}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


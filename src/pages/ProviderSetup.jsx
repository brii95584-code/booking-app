import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, Loader2, MapPin, Home, Plus, Trash2, Star } from "lucide-react";
import { useProvider } from "@/hooks/useProvider";
import { ServiceProvider } from "@/api/entities";
import { UploadFile } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/use-toast";
import { LONDON_CITIES, LONDON_POSTCODES, buildProviderLocation } from "@/lib/providerLocation";

const SPECIALTIES = [
  { key: "barber", label: "Barber" },
  { key: "hair_dresser", label: "Hair Dresser" },
  { key: "nail_technician", label: "Nail Technician" },
];

const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

export default function ProviderSetup() {
  const navigate = useNavigate();
  const { provider, me, refresh } = useProvider();

  const [image, setImage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [businessName, setBusinessName] = useState("");
  const [specialty, setSpecialty] = useState("barber");
  const [description, setDescription] = useState("");
  const [city, setCity] = useState("Manchester");
  const [postcode, setPostcode] = useState("M1 1AA");
  const [preciseLocation, setPreciseLocation] = useState("");
  const [phoneCountryCode, setPhoneCountryCode] = useState("+44");
  const [phone, setPhone] = useState("");
  const [gallery, setGallery] = useState([]);
  const [homeService, setHomeService] = useState(false);
  const [services, setServices] = useState([]);
  const [availability, setAvailability] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (provider) {
      setImage(provider.profile_image || "");
      setBusinessName(provider.business_name || "");
      setSpecialty(provider.specialty || "barber");
      setDescription(provider.description || "");
      const parsedLocation = provider.location || "";
      const locationParts = parsedLocation.split(" • ");
      if (locationParts.length >= 3) {
        setCity(locationParts[0] || "Manchester");
        setPostcode(locationParts[1] || "M1 1AA");
        setPreciseLocation(locationParts.slice(2).join(" • "));
      } else {
        setCity(provider.city || "Manchester");
        setPostcode(provider.postcode || "M1 1AA");
        setPreciseLocation(provider.precise_location || "");
      }
      setPhone(provider.phone || "");
      setGallery(provider.gallery_images || []);
      setHomeService(!!provider.offers_home_service);
      setServices(provider.services || []);
      setAvailability(provider.available_slots || []);
    }
  }, [provider]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const img = await validateImage(file);
      if (!img) return;
      const cropped = await cropImageToRatio(file, 4, 3);
      const processed = await processImageFile(cropped);
      const { file_url, error } = await UploadFile({ file: processed });
      if (error) toast({ title: "Upload fallback", description: error });
      setImage(file_url);
      toast({ title: "Uploaded", description: "Profile image uploaded" });
    } finally {
      setUploading(false);
    }
  };

  const handleGalleryUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (gallery.length >= 5) return;
    setUploading(true);
    try {
      const img = await validateImage(file);
      if (!img) return;
      const cropped = await cropImageToRatio(file, 4, 3);
      const processed = await processImageFile(cropped);
      const { file_url, error } = await UploadFile({ file: processed });
      if (error) toast({ title: "Upload fallback", description: error });
      setGallery((g) => [...g, file_url]);
      toast({ title: "Uploaded", description: "Gallery image added" });
    } finally {
      setUploading(false);
    }
  };

  const removeGalleryImage = (index) => setGallery((g) => g.filter((_, i) => i !== index));

  async function processImageFile(file) {
    const MAX_BYTES = 2 * 1024 * 1024; // 2MB
    const MAX_WIDTH = 1600;

    if (file.size <= MAX_BYTES) {
      // still check dimensions but if fine, return original file
    }

    // load image
    const img = await new Promise((res, rej) => {
      const reader = new FileReader();
      reader.onload = () => {
        const image = new Image();
        image.onload = () => res(image);
        image.onerror = rej;
        image.src = reader.result;
      };
      reader.onerror = rej;
      reader.readAsDataURL(file);
    });

    const scale = Math.min(1, MAX_WIDTH / img.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    // try multiple quality settings until under MAX_BYTES
    for (let q = 0.9; q >= 0.5; q -= 0.1) {
      const blob = await new Promise((res) => canvas.toBlob(res, "image/jpeg", q));
      if (!blob) continue;
      if (blob.size <= MAX_BYTES) {
        return new File([blob], file.name.replace(/\.[^.]+$/, ".jpg"), { type: "image/jpeg" });
      }
      // if reached lowest quality, still return it
      if (q <= 0.5) return new File([blob], file.name.replace(/\.[^.]+$/, ".jpg"), { type: "image/jpeg" });
    }

    return file;
  }

  async function validateImage(file) {
    const MIN_WIDTH = 400;
    const MIN_HEIGHT = 300;
    const img = await new Promise((res, rej) => {
      const reader = new FileReader();
      reader.onload = () => {
        const image = new Image();
        image.onload = () => res(image);
        image.onerror = rej;
        image.src = reader.result;
      };
      reader.onerror = rej;
      reader.readAsDataURL(file);
    });
    if (img.width < MIN_WIDTH || img.height < MIN_HEIGHT) {
      toast({ title: "Image too small", description: `Min size ${MIN_WIDTH}x${MIN_HEIGHT}px` });
      return null;
    }
    return img;
  }

  async function cropImageToRatio(file, rw = 4, rh = 3) {
    const img = await new Promise((res, rej) => {
      const reader = new FileReader();
      reader.onload = () => {
        const image = new Image();
        image.onload = () => res(image);
        image.onerror = rej;
        image.src = reader.result;
      };
      reader.onerror = rej;
      reader.readAsDataURL(file);
    });

    const targetRatio = rw / rh;
    let sx = 0,
      sy = 0,
      sWidth = img.width,
      sHeight = img.height;

    const currentRatio = img.width / img.height;
    if (currentRatio > targetRatio) {
      // image too wide -> crop left/right
      sWidth = Math.round(img.height * targetRatio);
      sx = Math.round((img.width - sWidth) / 2);
    } else if (currentRatio < targetRatio) {
      // image too tall -> crop top/bottom
      sHeight = Math.round(img.width / targetRatio);
      sy = Math.round((img.height - sHeight) / 2);
    }

    const canvas = document.createElement("canvas");
    canvas.width = sWidth;
    canvas.height = sHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, sWidth, sHeight);

    const blob = await new Promise((res) => canvas.toBlob(res, "image/jpeg", 0.9));
    return new File([blob], file.name.replace(/\.[^.]+$/, ".jpg"), { type: "image/jpeg" });
  }

  function onGalleryDragStart(e, index) {
    e.dataTransfer.setData("text/plain", String(index));
    e.dataTransfer.effectAllowed = "move";
  }

  function onGalleryDrop(e, toIndex) {
    e.preventDefault();
    const from = Number(e.dataTransfer.getData("text/plain"));
    if (Number.isNaN(from)) return;
    if (from === toIndex) return;
    setGallery((g) => {
      const copy = [...g];
      const [moved] = copy.splice(from, 1);
      copy.splice(toIndex, 0, moved);
      return copy;
    });
  }

  function setPrimaryImage(index) {
    setGallery((g) => {
      if (index === 0) return g;
      const copy = [...g];
      const [item] = copy.splice(index, 1);
      copy.unshift(item);
      return copy;
    });
  }

  const addService = () => setServices((s) => [...s, { name: "", duration_minutes: 30, price: 0 }]);
  const updateService = (i, patch) =>
    setServices((s) => s.map((svc, idx) => (idx === i ? { ...svc, ...patch } : svc)));
  const removeService = (i) => setServices((s) => s.filter((_, idx) => idx !== i));

  const addAvailability = () =>
    setAvailability((a) => [...a, { day: "mon", start_time: "09:00", end_time: "18:00" }]);
  const updateAvailability = (i, patch) =>
    setAvailability((a) => a.map((slot, idx) => (idx === i ? { ...slot, ...patch } : slot)));
  const removeAvailability = (i) => setAvailability((a) => a.filter((_, idx) => idx !== i));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const location = buildProviderLocation(city, postcode, preciseLocation);
      const payload = {
        user_id: me.id,
        business_name: businessName,
        specialty,
        description,
        location,
        city,
        postcode,
        precise_location: preciseLocation,
        phone: `${phoneCountryCode} ${phone}`.trim(),
        gallery_images: gallery,
        profile_image: image || (gallery && gallery[0]) || "",
        offers_home_service: homeService,
        services,
        available_slots: availability,
        rating: provider?.rating || 0,
        review_count: provider?.review_count || 0,
        reviews: provider?.reviews || [],
      };
      if (provider) {
        await ServiceProvider.update(provider.id, payload);
      } else {
        await ServiceProvider.create(payload);
      }
      await refresh();
      navigate("/provider/dashboard");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background px-4 py-6 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-stone-900">Set up your store</h1>
      <p className="text-sm text-stone-500 mt-1 mb-6">
        Create your provider profile to start receiving bookings
      </p>

      <form onSubmit={handleSave} className="space-y-5">
        <div>
          <p className="text-sm font-semibold text-stone-700 mb-2">Profile image</p>
          <label className="h-28 w-28 rounded-2xl bg-blue-50 border-2 border-dashed border-blue-200 flex flex-col items-center justify-center cursor-pointer overflow-hidden mx-auto sm:mx-0">
            {image ? (
              <img src={image} alt="" className="w-full h-full object-cover" />
            ) : uploading ? (
              <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
            ) : (
              <>
                <Upload className="w-6 h-6 text-blue-500 mb-1" />
                <span className="text-xs text-blue-500">Upload</span>
              </>
            )}
            <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
          </label>
        </div>

        <div>
          <p className="text-sm font-semibold text-stone-700 mb-1.5">Gallery (max 5)</p>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              {gallery.map((g, i) => (
                <div
                  key={i}
                  draggable
                  onDragStart={(e) => onGalleryDragStart(e, i)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => onGalleryDrop(e, i)}
                  className={`relative w-20 h-20 rounded-xl overflow-hidden border ${i === 0 ? 'border-pink-400' : 'border-stone-100'}`}
                >
                  <img src={g} alt={`gallery-${i}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeGalleryImage(i)}
                    className="absolute top-1 right-1 bg-white/80 rounded-full p-1 text-red-500"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrimaryImage(i)}
                    title="Set as primary"
                    className="absolute top-1 left-1 bg-white/80 rounded-full p-1 text-yellow-500"
                  >
                    <Star className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {gallery.length < 5 && (
                <label className="w-20 h-20 rounded-xl border border-dashed border-stone-200 flex items-center justify-center cursor-pointer">
                  <Upload className="w-5 h-5 text-stone-500" />
                  <input type="file" accept="image/*" onChange={handleGalleryUpload} className="hidden" />
                </label>
              )}
            </div>
            <p className="text-xs text-stone-500">Showcase up to 5 photos of your shop or past work.</p>
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold text-stone-700 mb-1.5">Business name</p>
          <Input required value={businessName} onChange={(e) => setBusinessName(e.target.value)} />
        </div>

        <div>
          <p className="text-sm font-semibold text-stone-700 mb-1.5">Specialty</p>
          <div className="grid grid-cols-3 gap-2">
            {SPECIALTIES.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => setSpecialty(key)}
                className={cn(
                  "py-2.5 rounded-xl text-xs font-medium border",
                  specialty === key ? "bg-blue-500 text-white border-blue-500" : "border-stone-200 text-stone-600"
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold text-stone-700 mb-1.5">Description</p>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Tell customers about your business..."
          />
        </div>

        <div>
          <p className="text-sm font-semibold text-stone-700 mb-1.5">Location</p>
          <div className="space-y-3 rounded-2xl border border-stone-200 bg-stone-50/70 p-3">
            <div className="relative">
              <MapPin className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 pl-9 text-sm text-stone-700 outline-none focus:ring-2 focus:ring-blue-300"
              >
                {LONDON_CITIES.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
            <select
              value={postcode}
              onChange={(e) => setPostcode(e.target.value)}
              className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700 outline-none focus:ring-2 focus:ring-blue-300"
            >
              {LONDON_POSTCODES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <Input
              value={preciseLocation}
              onChange={(e) => setPreciseLocation(e.target.value)}
              placeholder="Precise location (e.g. Flat 2, 24 Baker Street)"
            />
            <p className="text-xs text-stone-500">This will appear professionally as “City • Postcode • Precise address”.</p>
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold text-stone-700 mb-1.5">Phone</p>
          <div className="flex items-center gap-2">
            <select
              value={phoneCountryCode}
              onChange={(e) => setPhoneCountryCode(e.target.value)}
              className="rounded-2xl border border-stone-200 bg-white px-3 py-3 text-sm text-stone-700 outline-none focus:ring-2 focus:ring-blue-300"
            >
              <option value="+44">🇬🇧 +44</option>
              <option value="+1">🇺🇸 +1</option>
              <option value="+91">🇮🇳 +91</option>
            </select>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone number" />
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-stone-700">
          <input
            type="checkbox"
            checked={homeService}
            onChange={(e) => setHomeService(e.target.checked)}
            className="w-4 h-4"
          />
          <Home className="w-4 h-4 text-emerald-500" />
          Offer home service
        </label>

        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-semibold text-stone-700">Services</p>
            <button type="button" onClick={addService} className="text-xs font-semibold text-blue-600 flex items-center gap-1">
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
          <div className="space-y-2">
            {services.map((s, i) => (
              <div key={i} className="flex items-center gap-2 bg-stone-50 rounded-xl p-2">
                <Input
                  placeholder="Name"
                  value={s.name}
                  onChange={(e) => updateService(i, { name: e.target.value })}
                  className="flex-1"
                />
                <Input
                  type="number"
                  placeholder="Mins"
                  value={s.duration_minutes}
                  onChange={(e) => updateService(i, { duration_minutes: Number(e.target.value) })}
                  className="w-20"
                />
                <Input
                  type="number"
                  placeholder="£"
                  value={s.price}
                  onChange={(e) => updateService(i, { price: Number(e.target.value) })}
                  className="w-20"
                />
                <button type="button" onClick={() => removeService(i)} className="text-red-400 shrink-0">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-semibold text-stone-700">Availability</p>
            <button
              type="button"
              onClick={addAvailability}
              className="text-xs font-semibold text-blue-600 flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
          <div className="space-y-2">
            {availability.map((slot, i) => (
              <div key={i} className="flex items-center gap-2 bg-stone-50 rounded-xl p-2">
                <select
                  value={slot.day}
                  onChange={(e) => updateAvailability(i, { day: e.target.value })}
                  className="rounded-lg bg-white text-sm px-2 py-2 border border-stone-200"
                >
                  {DAYS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <Input
                  type="time"
                  value={slot.start_time}
                  onChange={(e) => updateAvailability(i, { start_time: e.target.value })}
                  className="flex-1"
                />
                <Input
                  type="time"
                  value={slot.end_time}
                  onChange={(e) => updateAvailability(i, { end_time: e.target.value })}
                  className="flex-1"
                />
                <button type="button" onClick={() => removeAvailability(i)} className="text-red-400 shrink-0">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full h-12 rounded-2xl bg-blue-500 hover:bg-blue-600 disabled:opacity-60 text-white font-semibold"
        >
          {saving ? "Saving..." : provider ? "Update Store" : "Create Store"}
        </button>
      </form>
    </div>
  );
}

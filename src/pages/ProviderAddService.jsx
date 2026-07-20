import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, Upload, Loader2, Clock, Check } from "lucide-react";
import { useProvider } from "@/hooks/useProvider";
import { ServiceProvider } from "@/api/entities";
import { UploadFile } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";

const DURATIONS = [15, 30, 45, 60, 75, 90, 120];

export default function ProviderAddService() {
  const navigate = useNavigate();
  const { provider, refresh } = useProvider();

  const [name, setName] = useState("");
  const [duration, setDuration] = useState("30");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await UploadFile({ file });
      setImage(file_url);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!provider) return;
    setSaving(true);
    try {
      const newService = {
        name,
        duration_minutes: Number(duration),
        price: Number(price),
        description,
        image,
      };
      const services = [...(provider.services || []), newService];
      await ServiceProvider.update(provider.id, { services });
      await refresh();
      navigate("/provider/services");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-luxcream px-4 py-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-stone-500 mb-4">
        <ChevronLeft className="w-4 h-4" /> Add Service
      </button>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <p className="text-sm font-semibold text-luxbrown mb-2">Service Image</p>
          <label className="h-32 rounded-2xl bg-luxcream border-2 border-dashed border-[#BFDBFE] flex flex-col items-center justify-center cursor-pointer overflow-hidden relative">
            {image ? (
              <img src={image} alt="" className="w-full h-full object-cover" />
            ) : uploading ? (
              <Loader2 className="w-6 h-6 text-luxbrown animate-spin" />
            ) : (
              <>
                <Upload className="w-6 h-6 text-luxbrown mb-1" />
                <span className="text-xs text-luxbrown">Upload image</span>
              </>
            )}
            <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
          </label>
        </div>

        <div>
          <p className="text-sm font-semibold text-luxbrown mb-1.5">Service Name</p>
          <Input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Classic Haircut"
            className="bg-white border border-[#FCE7F3] text-luxbrown focus:ring-luxgold"
          />
        </div>

        <div>
          <p className="text-sm font-semibold text-luxbrown mb-1.5 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> Duration
          </p>
          <Select value={duration} onValueChange={setDuration}>
            <SelectTrigger className="bg-white border border-[#FCE7F3] text-luxbrown w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DURATIONS.map((d) => (
                <SelectItem key={d} value={String(d)}>
                  {d} minutes
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <p className="text-sm font-semibold text-luxbrown mb-1.5">Price (£)</p>
          <Input
            required
            type="number"
            min="0"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="25.00"
            className="bg-white border border-[#FCE7F3] text-luxbrown focus:ring-luxgold"
          />
        </div>

        <div>
          <p className="text-sm font-semibold text-luxbrown mb-1.5">Description</p>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe this service..."
            className="bg-white border border-[#FCE7F3] text-luxbrown focus:ring-luxgold"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full h-14 rounded-2xl bg-luxbrown text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
        >
          <Check className="w-4 h-4" />
          {saving ? "Saving..." : "Add Service"}
        </button>
      </form>
    </div>
  );
}

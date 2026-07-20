import { Link } from "react-router-dom";
import { Star, Pencil, Store, MapPin, Phone, Mail, ChevronRight } from "lucide-react";
import { useProvider } from "@/hooks/useProvider";

const cardBase = "bg-white rounded-3xl border border-[#FCE7F3] shadow-sm";

export default function ProviderProfile() {
  const { provider, me, loading } = useProvider();

  if (loading) {
    return (
      <div className="min-h-screen bg-luxcream flex justify-center pt-24">
        <div className="w-9 h-9 border-4 border-luxgold border-t-luxbrown rounded-full animate-spin" />
      </div>
    );
  }

  const name = me?.full_name || "Provider";
  const initial = name[0]?.toUpperCase() || "P";

  return (
    <div className="min-h-screen bg-luxcream">
      <div className="bg-gradient-to-br from-pink-500 to-blue-500 rounded-b-[2rem] px-5 pt-10 pb-8 text-white text-center">
        <div className="w-20 h-20 rounded-full bg-luxgold border-4 border-white/30 mx-auto flex items-center justify-center text-2xl font-bold text-luxbrown overflow-hidden">
          {provider?.profile_image ? (
            <img src={provider.profile_image} alt="" className="w-full h-full object-cover" />
          ) : (
            initial
          )}
        </div>
        <p className="font-bold mt-3">{name}</p>
        <p className="text-sm text-white/80">{provider?.business_name}</p>
        <div className="flex items-center justify-center gap-1 text-sm mt-1">
          <Star className="w-4 h-4 fill-luxgold text-luxgold" />
          {(provider?.rating || 0).toFixed(1)} · {provider?.review_count || 0} reviews
        </div>
        <Link
          to="/provider/setup"
          className="inline-flex items-center gap-1.5 mt-4 text-xs font-semibold px-4 py-2 rounded-xl bg-white/15"
        >
          <Pencil className="w-3.5 h-3.5" /> Edit Profile
        </Link>
      </div>

      <div className="px-4 -mt-3 space-y-4">
        <div className={`${cardBase} p-4`}>
          <p className="font-bold text-luxbrown mb-2">Business Information</p>
          {[
            { icon: Store, label: "Business Name", value: provider?.business_name },
            { icon: MapPin, label: "Location", value: provider?.location || [provider?.city, provider?.postcode, provider?.precise_location].filter(Boolean).join(" • ") },
            { icon: Phone, label: "Phone", value: provider?.phone },
            { icon: Mail, label: "Email", value: me?.email },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-3 py-2.5 border-b border-[#FDF2F8] last:border-0">
              <div className="w-9 h-9 rounded-xl bg-luxgold-soft flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4 text-luxbrown" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-stone-400">{label}</p>
                <p className="text-sm font-medium text-luxbrown truncate">{value || "—"}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-stone-300 shrink-0" />
            </div>
          ))}
        </div>

        {provider?.gallery_images && provider.gallery_images.length > 0 && (
          <div className={`${cardBase} p-4`}>
            <p className="font-bold text-luxbrown mb-2">Gallery</p>
            <div className="grid grid-cols-2 gap-2">
              {provider.gallery_images.map((img, i) => (
                <div key={i} className="w-full h-28 rounded-xl overflow-hidden">
                  <img src={img} alt={`gallery-${i}`} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </div>
        )}

        <Link to="/provider/settings" className={`${cardBase} p-4 flex items-center justify-between`}>
          <div>
            <p className="font-semibold text-luxbrown text-sm">Business Settings</p>
            <p className="text-xs text-stone-400">Hours, policies & more</p>
          </div>
          <ChevronRight className="w-4 h-4 text-stone-300" />
        </Link>
      </div>
    </div>
  );
}

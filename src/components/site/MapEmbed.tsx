import { getContact } from "@/lib/settings";
import { site } from "@/config/site";

/** Bản đồ Google nhúng theo địa chỉ cửa hàng (không cần API key). */
export async function MapEmbed({ className = "aspect-[4/3]" }: { className?: string }) {
  const c = await getContact();
  return (
    <div className={`overflow-hidden rounded-xl2 bg-white shadow-card ${className}`}>
      <iframe
        title={`Bản đồ ${site.name}`}
        src={`https://maps.google.com/maps?q=${encodeURIComponent(c.address)}&z=16&output=embed`}
        className="h-full w-full border-0"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}

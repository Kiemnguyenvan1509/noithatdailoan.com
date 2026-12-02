import { Clock, MapPin, Phone } from "lucide-react";
import { site, telUrl } from "@/config/site";

export function TopBar() {
  return (
    <div className="hidden bg-ink text-[13px] text-white/85 md:block">
      <div className="container-site flex h-9 items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <span className="flex items-center gap-1.5">
            <Clock className="size-3.5 text-yellow" /> {site.workingHours}
          </span>
          <span className="hidden items-center gap-1.5 lg:flex">
            <MapPin className="size-3.5 text-yellow" /> {site.address}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Phone className="size-3.5 text-yellow" />
          <a href={telUrl(site.hotline)} className="hover:text-yellow">
            {site.hotlineDisplay}
          </a>
          <span className="text-white/40">–</span>
          <a href={telUrl(site.hotline2)} className="hover:text-yellow">
            {site.hotline2Display}
          </a>
        </div>
      </div>
    </div>
  );
}

import { Clock, MapPin, Phone } from "lucide-react";
import { getContact } from "@/lib/settings";
import { formatPhone, telHref } from "@/lib/contact";

export async function TopBar() {
  const c = await getContact();
  return (
    <div className="hidden bg-ink text-[13px] text-white/85 md:block">
      <div className="container-site flex h-9 items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <span className="flex items-center gap-1.5">
            <Clock className="size-3.5 text-yellow" /> {c.workingHours}
          </span>
          <span className="hidden items-center gap-1.5 lg:flex">
            <MapPin className="size-3.5 text-yellow" /> {c.address}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Phone className="size-3.5 text-yellow" />
          <a href={telHref(c.hotline)} className="hover:text-yellow">
            {formatPhone(c.hotline)}
          </a>
          {c.hotline2 && (
            <>
              <span className="text-white/40">–</span>
              <a href={telHref(c.hotline2)} className="hover:text-yellow">
                {formatPhone(c.hotline2)}
              </a>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

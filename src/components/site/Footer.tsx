import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { policyLinks, site, telUrl } from "@/config/site";
import { FacebookIcon } from "@/components/ui/icons";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="bg-ink pb-20 text-[14px] text-beige/75 lg:pb-0">
      <div className="container-site grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.3fr_1.2fr_0.9fr_1.1fr]">
        <div>
          <Logo light />
          <p className="mt-5 max-w-xs leading-relaxed">{site.footerAbout}</p>
        </div>

        <div>
          <h3 className="mb-4 text-base text-yellow">Liên hệ</h3>
          <ul className="space-y-3">
            <li className="flex gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-yellow" /> {site.address}
            </li>
            <li className="flex gap-2.5">
              <Phone className="mt-0.5 size-4 shrink-0 text-yellow" />
              <span>
                <a href={telUrl(site.hotline)} className="hover:text-yellow">
                  {site.hotlineDisplay}
                </a>{" "}
                –{" "}
                <a href={telUrl(site.hotline2)} className="hover:text-yellow">
                  {site.hotline2Display}
                </a>
              </span>
            </li>
            <li className="flex gap-2.5">
              <Mail className="mt-0.5 size-4 shrink-0 text-yellow" />
              <a href={`mailto:${site.email}`} className="hover:text-yellow">
                {site.email}
              </a>
            </li>
            <li className="flex gap-2.5">
              <Clock className="mt-0.5 size-4 shrink-0 text-yellow" /> {site.workingHours}
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-base text-yellow">Chính sách</h3>
          <ul className="space-y-3">
            {policyLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-yellow">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-base text-yellow">Kết nối với Huy Hoa</h3>
          <a
            href={site.facebook}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-xl bg-espresso p-4 transition hover:bg-brown"
          >
            <span className="flex size-10 items-center justify-center rounded-full bg-[#1877f2] text-white">
              <FacebookIcon className="size-5" />
            </span>
            <span className="text-sm leading-snug">
              <span className="block font-semibold text-white">Fanpage Facebook</span>
              {site.name}
            </span>
          </a>
          <a
            href={site.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex items-center gap-2 text-sm font-semibold text-yellow hover:underline"
          >
            <MapPin className="size-4" /> Xem bản đồ chỉ đường
          </a>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="container-site py-5 text-center text-xs text-beige/50">
          © <CopyrightYear /> {site.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

async function CopyrightYear() {
  "use cache";
  return new Date().getFullYear();
}

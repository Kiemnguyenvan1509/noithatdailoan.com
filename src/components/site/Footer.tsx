import { getContact } from "@/lib/settings";
import { formatPhone, telHref } from "@/lib/contact";
import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { policyLinks, site } from "@/config/site";
import { FacebookIcon } from "@/components/ui/icons";
import { Logo } from "./Logo";

export async function Footer() {
  const c = await getContact();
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
              <MapPin className="mt-0.5 size-4 shrink-0 text-yellow" /> {c.address}
            </li>
            <li className="flex gap-2.5">
              <Phone className="mt-0.5 size-4 shrink-0 text-yellow" />
              <span>
                <a href={telHref(c.hotline)} className="hover:text-yellow">
                  {formatPhone(c.hotline)}
                </a>{" "}
                –{" "}
                <a href={telHref(c.hotline2)} className="hover:text-yellow">
                  {formatPhone(c.hotline2)}
                </a>
              </span>
            </li>
            <li className="flex gap-2.5">
              <Mail className="mt-0.5 size-4 shrink-0 text-yellow" />
              <a href={`mailto:${c.email}`} className="hover:text-yellow">
                {c.email}
              </a>
            </li>
            <li className="flex gap-2.5">
              <Clock className="mt-0.5 size-4 shrink-0 text-yellow" /> {c.workingHours}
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
            href={c.facebook}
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
            href={c.mapUrl}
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
          © <CopyrightYear /> {site.name}. Design by{" "}
          <a
            href="https://zalo.me/0817448123"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-beige/70 underline-offset-2 transition-colors hover:text-yellow hover:underline"
          >
            BAPAGENCY
          </a>
        </p>
      </div>
    </footer>
  );
}

export async function CopyrightYear() {
  "use cache";
  return new Date().getFullYear();
}

import { getContact } from "@/lib/settings";
import { formatPhone, telHref, zaloHref } from "@/lib/contact";
import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { site } from "@/config/site";
import { PageBanner } from "@/components/ui/PageBanner";
import { LeadForm } from "@/components/ui/LeadForm";
import { FacebookIcon, ZaloIcon } from "@/components/ui/icons";
import { MapEmbed } from "@/components/site/MapEmbed";

export async function generateMetadata(): Promise<Metadata> {
  const c = await getContact();
  return {
    title: "Liên hệ",
    description: `Liên hệ ${site.name}: ${c.address}. Hotline/Zalo ${formatPhone(c.hotline)}.`,
    alternates: { canonical: "/lien-he" },
  };
}


export default async function ContactPage() {
  const c = await getContact();
  const CARDS = [
    { icon: MapPin, title: "Địa chỉ", lines: [c.address], href: c.mapUrl },
    {
      icon: Phone,
      title: "Hotline",
      lines: [formatPhone(c.hotline), formatPhone(c.hotline2)],
      href: telHref(c.hotline),
    },
    { icon: Mail, title: "Email", lines: [c.email], href: `mailto:${c.email}` },
    { icon: Clock, title: "Giờ làm việc", lines: [c.workingHours] },
  ];

  return (
    <>
      <PageBanner
        title="Liên hệ Huy Hoa"
        subtitle="Ghé showroom tại TP. Bà Rịa hoặc kết nối nhanh qua Zalo để được tư vấn mẫu mã và báo giá."
        crumbs={[{ label: "Liên hệ" }]}
      />

      <div className="container-site py-10 md:py-14">
        {/* Khối Zalo nổi bật */}
        <div className="flex flex-col items-start gap-5 rounded-xl2 bg-yellow p-6 md:flex-row md:items-center md:p-8">
          <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-white">
            <ZaloIcon className="size-10 text-zalo" />
          </span>
          <div className="flex-1">
            <p className="text-xs font-bold tracking-[0.18em] text-espresso uppercase">Kết nối trực tiếp</p>
            <h2 className="mt-1 text-2xl md:text-3xl">Chat Zalo để đặt hàng & nhận báo giá</h2>
            <p className="mt-1 text-sm text-ink/75">Gửi ảnh mẫu, kích thước – Huy Hoa phản hồi trong giờ làm việc.</p>
          </div>
          <a
            href={zaloHref(c.zalo)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 items-center gap-2 rounded-full bg-ink px-6 font-bold text-white hover:bg-espresso"
          >
            Chat Zalo ngay
          </a>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CARDS.map((c) => {
            const body = (
              <>
                <span className="flex size-11 items-center justify-center rounded-full bg-yellow text-brown">
                  <c.icon className="size-5" />
                </span>
                <h3 className="mt-4 text-base">{c.title}</h3>
                {c.lines.map((l) => (
                  <p key={l} className="mt-1 text-sm">
                    {l}
                  </p>
                ))}
              </>
            );
            return c.href ? (
              <a
                key={c.title}
                href={c.href}
                target={c.href.startsWith("http") ? "_blank" : undefined}
                rel="noopener noreferrer"
                className="rounded-card bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-card-hover"
              >
                {body}
              </a>
            ) : (
              <div key={c.title} className="rounded-card bg-white p-5 shadow-card">
                {body}
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <a href={zaloHref(c.zalo)} target="_blank" rel="noopener noreferrer" className={pill + " bg-zalo text-white"}>
            <ZaloIcon className="size-5" /> Chat Zalo
          </a>
          <a href={c.facebook} target="_blank" rel="noopener noreferrer" className={pill + " bg-brown text-white"}>
            <FacebookIcon className="size-4" /> Chat Facebook
          </a>
          <a href={telHref(c.hotline)} className={pill + " bg-yellow text-ink"}>
            <Phone className="size-4" /> Gọi điện
          </a>
          <a href={c.mapUrl} target="_blank" rel="noopener noreferrer" className={pill + " bg-ink text-white"}>
            <MapPin className="size-4" /> Chỉ đường
          </a>
        </div>

        <div id="tu-van" className="mt-10 grid scroll-mt-24 gap-6 lg:grid-cols-[1.2fr_1fr]">
          <MapEmbed className="min-h-80" />
          <div>
            <h2 className="mb-1 text-2xl">Gửi yêu cầu tư vấn</h2>
            <p className="mb-4 text-sm">Để lại thông tin, Huy Hoa sẽ liên hệ lại trong giờ làm việc.</p>
            <LeadForm />
          </div>
        </div>
      </div>
    </>
  );
}

const pill = "flex h-10 items-center gap-2 rounded-full px-5 text-sm font-bold transition hover:brightness-110";

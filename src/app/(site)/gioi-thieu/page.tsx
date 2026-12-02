import { getContact } from "@/lib/settings";
import type { Metadata } from "next";
import { BadgeCheck, Hammer, MapPin, MessagesSquare, PencilRuler, Truck } from "lucide-react";
import { getPage } from "@/lib/catalog";
import { getHeroImage } from "@/lib/queries";
import { site } from "@/config/site";
import { PageBanner } from "@/components/ui/PageBanner";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { SmartImage } from "@/components/ui/SmartImage";
import { ButtonLink } from "@/components/ui/Button";
import { MapEmbed } from "@/components/site/MapEmbed";

export const metadata: Metadata = {
  title: "Giới thiệu",
  description: "Hơn 10 năm thiết kế và thi công nội thất nhựa Đài Loan tại Bà Rịa – Vũng Tàu.",
  alternates: { canonical: "/gioi-thieu" },
};

const STATS = [
  { value: "10+ năm", label: "kinh nghiệm" },
  { value: "10 năm", label: "bảo hành đến" },
  { value: "100%", label: "miễn phí lắp đặt tại TP. Bà Rịa" },
];

const STEPS = [
  { icon: MessagesSquare, title: "Tư vấn", text: "Tiếp nhận nhu cầu qua Zalo, điện thoại hoặc tại showroom." },
  { icon: PencilRuler, title: "Đo đạc & thiết kế", text: "Đo thực tế, tư vấn kích thước, màu sắc phù hợp không gian." },
  { icon: Hammer, title: "Sản xuất", text: "Gia công từ nhựa ABS lõi rỗng 2 lớp theo đúng thiết kế." },
  { icon: Truck, title: "Giao hàng & lắp đặt", text: "Vận chuyển, lắp đặt tận nơi và bàn giao kèm phiếu bảo hành." },
];

export default async function AboutPage() {
  const c = await getContact();
  const [page, image] = await Promise.all([getPage("gioi-thieu"), getHeroImage()]);

  return (
    <>
      <PageBanner
        title="Hơn 10 năm mang nội thất nhựa Đài Loan đến mọi gia đình"
        crumbs={[{ label: "Giới thiệu" }]}
      />

      <section className="container-site grid items-start gap-10 py-14 md:py-20 lg:grid-cols-2">
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl2 shadow-card lg:sticky lg:top-24">
          <SmartImage src={image} alt={site.name} sizes="(max-width: 1024px) 100vw, 50vw" />
        </div>
        <div>
          <p className="text-xs font-bold tracking-[0.18em] text-brown uppercase">Câu chuyện Huy Hoa</p>
          <h2 className="mt-2 text-3xl md:text-4xl">Đồng hành kiến tạo tổ ấm</h2>
          <span className="mt-3 block h-1 w-14 rounded-full bg-yellow" />
          {page && <div className="prose-content mt-6" dangerouslySetInnerHTML={{ __html: page.content }} />}
        </div>
      </section>

      <section className="bg-ink py-12">
        <dl className="container-site grid gap-8 text-center sm:grid-cols-3">
          {STATS.map((s) => (
            <div key={s.label}>
              <dt className="text-4xl font-extrabold text-yellow">{s.value}</dt>
              <dd className="mt-2 text-sm text-beige/75">{s.label}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="py-14 md:py-20">
        <div className="container-site">
          <SectionTitle label="Quy trình làm việc" title="4 bước hoàn thiện nội thất" />
          <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative rounded-card bg-white p-6 shadow-card">
                <span className="absolute top-5 right-5 text-4xl font-extrabold text-beige">{i + 1}</span>
                <span className="flex size-12 items-center justify-center rounded-full bg-yellow text-brown">
                  <s.icon className="size-6" />
                </span>
                <h3 className="mt-4 text-lg">{s.title}</h3>
                <p className="mt-2 text-sm">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-beige py-14 md:py-20">
        <div className="container-site grid items-center gap-8 lg:grid-cols-2">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-brown uppercase">Showroom & xưởng</p>
            <h2 className="mt-2 text-3xl">Ghé thăm Nội Thất Huy Hoa</h2>
            <ul className="mt-6 space-y-3">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 size-5 shrink-0 text-brown" /> {c.address}
              </li>
              <li className="flex gap-3">
                <BadgeCheck className="mt-0.5 size-5 shrink-0 text-brown" /> Giờ làm việc: {c.workingHours}
              </li>
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href={c.mapUrl} variant="dark">
                <MapPin className="size-4" /> Chỉ đường
              </ButtonLink>
              <ButtonLink href="/lien-he#tu-van">Đăng ký tư vấn miễn phí</ButtonLink>
            </div>
          </div>
          <MapEmbed />
        </div>
      </section>
    </>
  );
}

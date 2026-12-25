import { getContact, getProjects, getStats, getTestimonials } from "@/lib/settings";
import { formatPhone, telHref } from "@/lib/contact";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Hammer, MapPin, Phone, Quote, ShieldCheck, Sparkles, Star, Truck } from "lucide-react";
import { getHeroImage, getHomeCategories, getLatestPosts, getNewProducts, getPromoProducts } from "@/lib/queries";
import { ButtonLink } from "@/components/ui/Button";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { ProductCard } from "@/components/ui/ProductCard";
import { PostCard } from "@/components/ui/PostCard";
import { LeadForm } from "@/components/ui/LeadForm";
import { SmartImage } from "@/components/ui/SmartImage";
import { JsonLd, websiteSchema } from "@/components/site/JsonLd";

// Trang chủ: sản phẩm và bài viết đọc từ database (đã cache, xem src/lib/queries.ts).

const features = [
  { icon: Truck, title: "Giao hàng miễn phí", text: "Miễn phí 100% vận chuyển & lắp đặt tại TP. Bà Rịa" },
  { icon: Sparkles, title: "Tư vấn theo yêu cầu", text: "Thiết kế theo kích thước, màu sắc và không gian nhà bạn" },
  { icon: ShieldCheck, title: "Chính sách bảo hành", text: "Phiếu & tem bảo hành chính hãng cho mọi sản phẩm" },
  { icon: BadgeCheck, title: "Chất liệu cao cấp", text: "Nhựa ABS lõi rỗng 2 lớp, chống nước, chống mối mọt" },
];

const steps = [
  "Chọn mẫu bạn thích trên website",
  "Bấm “Liên hệ Zalo” gửi mẫu & kích thước",
  "Huy Hoa báo giá, giao hàng & lắp đặt tận nhà",
];

export const metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const c = await getContact();
  const [promo, latest, posts, categories, heroImage, stats, testimonials, projects] = await Promise.all([
    getPromoProducts(8),
    getNewProducts(8),
    getLatestPosts(4),
    getHomeCategories(),
    getHeroImage(),
    getStats(),
    getTestimonials(),
    getProjects(),
  ]);

  return (
    <>
      <JsonLd data={websiteSchema()} />
      {/* HERO */}
      <section className="relative overflow-hidden bg-espresso text-white">
        {/* Nền: chuyển màu espresso → đen + vệt sáng vàng mờ + lưới chấm rất nhẹ */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_30rem_at_85%_-10%,rgb(255_196_61/0.16),transparent_60%),linear-gradient(135deg,var(--color-espresso),var(--color-ink))]" />
        <div className="pointer-events-none absolute inset-0 [background-image:radial-gradient(rgb(255_255_255/0.06)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />
        <div className="container-site relative grid items-center gap-10 py-12 md:py-20 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-yellow/30 bg-yellow/10 px-3.5 py-1.5 text-xs font-bold tracking-wider text-yellow uppercase">
              <span className="size-1.5 rounded-full bg-yellow" /> Hơn 10 năm kinh nghiệm
            </span>
            <h1 className="mt-6 text-[2.35rem] leading-[1.08] text-white sm:text-5xl lg:text-[2.85rem] xl:text-[3.6rem]">
              Nội thất nhựa Đài Loan <span className="text-yellow">bền đẹp</span>, hiện đại cho tổ ấm của bạn
            </h1>
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-beige/80 md:text-lg">
              Chống nước, chống mối mọt, không cong vênh. Thiết kế & thi công trọn gói, miễn phí vận chuyển – lắp đặt tại
              TP. Bà Rịa.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/san-pham" size="lg">
                Xem sản phẩm <ArrowRight className="size-5" />
              </ButtonLink>
              <ButtonLink href="#tu-van" variant="outline-light" size="lg">
                Đăng ký tư vấn miễn phí
              </ButtonLink>
            </div>
            <dl className="mt-10 grid max-w-lg grid-cols-3 divide-x divide-white/10 rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm">
              {stats.slice(0, 3).map((st) => (
                <div key={st.label} className="px-3 py-3 first:pl-4 md:px-4 md:py-3.5 md:first:pl-5">
                  <dt className="text-lg leading-tight font-extrabold text-yellow md:text-2xl">{st.value}</dt>
                  <dd className="mt-0.5 text-xs leading-snug text-beige/65">{st.label}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative">
            <div className="relative aspect-[4/3.3] overflow-hidden rounded-[2rem] bg-brown/40 shadow-float ring-1 ring-white/10">
              <SmartImage src={heroImage} alt="Tủ bếp nhựa Đài Loan Huy Hoa" priority sizes="(max-width: 1024px) 100vw, 50vw" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/40 via-transparent to-transparent" />
            </div>
            <div className="absolute -bottom-5 left-4 flex items-center gap-3 rounded-2xl bg-white p-3 pr-5 text-ink shadow-float sm:left-6">
              <span className="flex size-11 items-center justify-center rounded-xl bg-yellow">
                <BadgeCheck className="size-5" />
              </span>
              <div>
                <p className="text-sm font-bold">Nhựa ABS lõi rỗng 2 lớp</p>
                <p className="text-xs text-body">Siêu cứng · siêu bền · chống nước</p>
              </div>
            </div>
            <div className="absolute -top-4 right-4 hidden items-center gap-2 rounded-full bg-yellow px-4 py-2 text-sm font-bold text-ink shadow-float sm:flex">
              <Truck className="size-4" /> Miễn phí lắp đặt
            </div>
          </div>
        </div>
      </section>

      {/* DANH MỤC */}
      <section className="py-16 md:py-24">
        <div className="container-site">
          <SectionTitle
            label="Danh mục nổi bật"
            title="Bạn đang cần gì?"
            subtitle="Danh mục sản phẩm của Nội thất nhựa Đài Loan Huy Hoa"
          />
          <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-4 md:gap-5 md:overflow-visible md:px-0">
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/${c.slug}`}
                className="reveal group relative aspect-[4/5] w-44 shrink-0 snap-start overflow-hidden rounded-card bg-beige shadow-card transition-shadow duration-300 hover:shadow-card-hover md:aspect-[4/4.4] md:w-auto"
              >
                <SmartImage
                  src={c.image}
                  alt=""
                  className="transition-transform duration-700 ease-out-soft group-hover:scale-[1.06]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 p-4">
                  <span className="text-[15px] leading-tight font-bold text-white md:text-base">{c.name}</span>
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-yellow text-ink transition-transform duration-300 group-hover:-rotate-45">
                    <ArrowRight className="size-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* VÌ SAO CHỌN */}
      <section className="bg-beige py-16 md:py-24">
        <div className="container-site">
          <SectionTitle label="Cam kết chất lượng" title="Vì sao chọn Huy Hoa?" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f, i) => (
              <div
                key={f.title}
                className="reveal group rounded-card border border-line bg-white/70 p-6 transition-colors duration-300 hover:border-yellow hover:bg-white"
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-espresso text-yellow transition-colors duration-300 group-hover:bg-yellow group-hover:text-espresso">
                    <f.icon className="size-6" />
                  </span>
                  <span className="text-sm font-extrabold text-brown/25">0{i + 1}</span>
                </div>
                <h3 className="mt-5 text-lg">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* KHUYẾN MÃI */}
      <section className="bg-ink py-16 md:py-24">
        <div className="container-site">
          <SectionTitle
            dark
            align="left"
            label="Ưu đãi đặc biệt"
            title={
              <>
                KHUYẾN MÃI <span className="ml-2 rounded-full bg-yellow px-2.5 py-1 align-middle text-xs text-ink">HOT</span>
              </>
            }
            action={
              <Link href="/khuyen-mai" className="flex items-center gap-1 text-sm font-bold text-yellow hover:gap-2">
                Xem tất cả sản phẩm <ArrowRight className="size-4" />
              </Link>
            }
          />
          <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
            {promo.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* BANNER VÀNG */}
      <section className="py-16">
        <div className="container-site">
          <div className="reveal relative flex flex-col gap-6 overflow-hidden rounded-xl2 bg-yellow p-8 md:flex-row md:items-center md:justify-between md:p-12">
            <div className="pointer-events-none absolute -top-24 -right-16 size-80 rounded-full bg-white/25 blur-2xl" />
            <Truck className="pointer-events-none absolute -bottom-10 left-1/2 size-64 text-ink/[0.04] md:size-80" />
            <div className="relative">
              <h2 className="max-w-xl text-2xl md:text-[2.25rem] md:leading-tight">
                Miễn phí 100% vận chuyển & lắp đặt tại TP. Bà Rịa
              </h2>
              <p className="mt-3 text-ink/70">Giao hàng 8:00 – 20:00 mỗi ngày trên toàn tỉnh BR-VT</p>
            </div>
            <a
              href={telHref(c.hotline)}
              className="relative inline-flex h-14 shrink-0 items-center gap-2.5 self-start rounded-full bg-ink px-7 font-bold text-white transition-colors hover:bg-espresso md:self-auto"
            >
              <Phone className="size-4 text-yellow" /> Gọi ngay {formatPhone(c.hotline)}
            </a>
          </div>
        </div>
      </section>

      {/* SẢN PHẨM MỚI */}
      <section className="pb-16 md:pb-24">
        <div className="container-site">
          <SectionTitle label="Vừa cập nhật" title="SẢN PHẨM MỚI VỀ" />
          <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
            {latest.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
          <div className="mt-10 text-center">
            <ButtonLink href="/san-pham" variant="outline">
              Xem tất cả sản phẩm <ArrowRight className="size-4" />
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* CÔNG TRÌNH THỰC TẾ (chỉ hiện khi admin đã thêm) */}
      {projects.length > 0 && (
        <section className="pb-16 md:pb-24">
          <div className="container-site">
            <SectionTitle label="Bàn giao tại Bà Rịa" title="Công trình thực tế" />
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
              {projects.slice(0, 6).map((p) => (
                <figure key={p.id} className="group relative aspect-[4/3] overflow-hidden rounded-card bg-beige">
                  <SmartImage src={p.image} alt={p.title} className="transition-transform duration-500 group-hover:scale-105" />
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-espresso/90 to-transparent p-3 pt-10 text-sm font-semibold text-white">
                    {p.title}
                    {p.location && (
                      <span className="mt-0.5 flex items-center gap-1 text-xs font-normal text-beige/80">
                        <MapPin className="size-3" /> {p.location}
                      </span>
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* KHÁCH HÀNG NÓI GÌ (chỉ hiện khi admin đã thêm) */}
      {testimonials.length > 0 && (
        <section className="pb-16 md:pb-24">
          <div className="container-site">
            <SectionTitle label="Đánh giá thực tế" title="Khách hàng nói gì" />
            <div className="grid gap-5 md:grid-cols-3">
              {testimonials.slice(0, 6).map((t) => (
                <blockquote key={t.id} className="flex flex-col rounded-card bg-white p-6 shadow-card">
                  <div className="flex items-center justify-between">
                    <span className="flex gap-0.5 text-yellow">
                      {Array.from({ length: t.rating }, (_, i) => (
                        <Star key={i} className="size-4 fill-current" />
                      ))}
                    </span>
                    <Quote className="size-6 text-brown/30" />
                  </div>
                  <p className="mt-4 flex-1 text-[15px]">“{t.content}”</p>
                  <footer className="mt-5 text-sm font-bold text-ink">
                    {t.name}
                    {t.area && <span className="font-normal text-body"> – {t.area}</span>}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TIN TỨC */}
      <section className="bg-beige py-16 md:py-24">
        <div className="container-site">
          <SectionTitle label="Kinh nghiệm chọn nội thất" title="TIN TỨC" />
          <div className="grid gap-5 lg:grid-cols-2">
            {posts[0] && <PostCard post={posts[0]} variant="featured" />}
            <div className="flex flex-col gap-4">
              {posts.slice(1).map((p) => (
                <PostCard key={p.slug} post={p} variant="compact" />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* TƯ VẤN */}
      <section id="tu-van" className="scroll-mt-24 bg-espresso py-16 md:py-24">
        <div className="container-site grid items-center gap-10 lg:grid-cols-2">
          <div className="text-white">
            <p className="text-xs font-bold tracking-[0.18em] text-yellow uppercase">Tư vấn miễn phí</p>
            <h2 className="mt-2 text-3xl text-white md:text-4xl">
              Đăng ký tư vấn <span className="text-yellow">miễn phí</span>
            </h2>
            <p className="mt-3 text-beige/80">Huy Hoa hân hạnh phục vụ quý khách!</p>
            <p className="mt-6 text-sm text-beige/70">
              Hotline:{" "}
              <a href={telHref(c.hotline2)} className="font-bold text-yellow">
                {formatPhone(c.hotline2)}
              </a>{" "}
              |{" "}
              <a href={telHref(c.hotline)} className="font-bold text-yellow">
                {formatPhone(c.hotline)}
              </a>
            </p>
          </div>
          <LeadForm />
        </div>
      </section>

      {/* CÁCH ĐẶT HÀNG */}
      <section className="py-16">
        <div className="container-site">
          <SectionTitle label="Đơn giản & nhanh chóng" title="Cách đặt hàng" />
          <ol className="relative grid gap-4 md:grid-cols-3 md:gap-6">
            {/* đường nối các bước (desktop) */}
            <span aria-hidden className="absolute top-[2.4rem] right-[16%] left-[16%] hidden border-t-2 border-dashed border-yellow/60 md:block" />
            {steps.map((s, i) => (
              <li
                key={s}
                className="reveal relative flex items-center gap-4 rounded-card border border-line bg-white p-5 md:flex-col md:p-7 md:text-center"
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-yellow text-lg font-extrabold text-ink ring-8 ring-cream">
                  {i + 1}
                </span>
                <span className="font-semibold text-ink">{s}</span>
              </li>
            ))}
          </ol>
          <p className="mt-6 flex items-center justify-center gap-2 text-sm">
            <Hammer className="size-4 text-brown" /> Lắp đặt tận nơi bởi thợ của Huy Hoa
          </p>
        </div>
      </section>
    </>
  );
}

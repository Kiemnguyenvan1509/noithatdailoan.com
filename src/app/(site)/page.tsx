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
      <section className="relative overflow-hidden bg-gradient-to-br from-espresso via-espresso to-ink text-white">
        <div className="pointer-events-none absolute -bottom-32 -left-20 size-96 rounded-full bg-yellow/10 blur-3xl" />
        <div className="container-site relative grid items-center gap-10 py-14 md:py-20 lg:grid-cols-2">
          <div>
            <span className="inline-block rounded-full bg-yellow px-3 py-1 text-xs font-bold tracking-wider text-ink uppercase">
              Hơn 10 năm kinh nghiệm
            </span>
            <h1 className="mt-5 text-4xl leading-[1.1] text-white md:text-6xl">
              Nội thất nhựa Đài Loan – <span className="text-yellow">Bền đẹp</span>, hiện đại cho tổ ấm của bạn
            </h1>
            <p className="mt-5 max-w-xl text-beige/85 md:text-lg">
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
            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4">
              {stats.slice(0, 3).map((st) => (
                <div key={st.label}>
                  <dt className="text-2xl font-extrabold text-yellow md:text-3xl">{st.value}</dt>
                  <dd className="mt-1 text-xs text-beige/70">{st.label}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative aspect-[4/3.4] overflow-hidden rounded-xl2 bg-brown/40 shadow-2xl">
            <SmartImage src={heroImage} alt="Tủ bếp nhựa Đài Loan Huy Hoa" priority sizes="(max-width: 1024px) 100vw, 50vw" />
            <div className="absolute right-4 bottom-4 left-4 flex items-center gap-3 rounded-2xl border border-white/30 bg-white/70 p-3 text-ink backdrop-blur-md md:right-auto">
              <span className="flex size-10 items-center justify-center rounded-full bg-yellow">
                <BadgeCheck className="size-5" />
              </span>
              <p className="text-sm font-semibold">Nhựa ABS lõi rỗng 2 lớp – siêu cứng, siêu bền</p>
            </div>
          </div>
        </div>
      </section>

      {/* DANH MỤC */}
      <section className="py-16 md:py-20">
        <div className="container-site">
          <SectionTitle
            label="Danh mục nổi bật"
            title="Bạn đang cần gì?"
            subtitle="Danh mục sản phẩm của Nội thất nhựa Đài Loan Huy Hoa"
          />
          <div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0">
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/${c.slug}`}
                className="group w-40 shrink-0 snap-start overflow-hidden rounded-card border-2 border-transparent bg-white shadow-card transition hover:-translate-y-1 hover:border-yellow md:w-auto"
              >
                <div className="relative aspect-[4/3] bg-beige">
                  <SmartImage src={c.image} alt="" />
                </div>
                <div className="flex items-center justify-between p-4">
                  <span className="font-bold text-ink">{c.name}</span>
                  <span className="flex size-7 items-center justify-center rounded-full bg-yellow transition group-hover:translate-x-0.5">
                    <ArrowRight className="size-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* VÌ SAO CHỌN */}
      <section className="bg-beige py-16 md:py-20">
        <div className="container-site">
          <SectionTitle label="Cam kết chất lượng" title="Vì sao chọn Huy Hoa?" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <div key={f.title} className="rounded-card bg-white p-6 shadow-card">
                <span className="flex size-12 items-center justify-center rounded-full bg-yellow text-brown">
                  <f.icon className="size-6" />
                </span>
                <h3 className="mt-4 text-lg">{f.title}</h3>
                <p className="mt-2 text-sm">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* KHUYẾN MÃI */}
      <section className="bg-ink py-16 md:py-20">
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
          <div className="relative overflow-hidden rounded-xl2 bg-yellow p-8 md:p-12">
            <Truck className="pointer-events-none absolute -right-6 -bottom-8 size-56 text-ink/5 md:size-72" />
            <h2 className="max-w-xl text-2xl md:text-4xl">Miễn phí 100% vận chuyển & lắp đặt tại TP. Bà Rịa</h2>
            <p className="mt-3 text-ink/75">Giao hàng 8:00 – 20:00 mỗi ngày trên toàn tỉnh BR-VT</p>
            <a
              href={telHref(c.hotline)}
              className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 font-bold text-white hover:bg-espresso"
            >
              <Phone className="size-4" /> Gọi ngay {formatPhone(c.hotline)}
            </a>
          </div>
        </div>
      </section>

      {/* SẢN PHẨM MỚI */}
      <section className="pb-16 md:pb-20">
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
        <section className="pb-16 md:pb-20">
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
        <section className="pb-16 md:pb-20">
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
      <section className="bg-beige py-16 md:py-20">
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
      <section id="tu-van" className="scroll-mt-24 bg-espresso py-16 md:py-20">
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
          <ol className="grid gap-4 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s} className="flex items-center gap-4 rounded-card bg-white p-5 shadow-card">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-yellow text-lg font-extrabold text-ink">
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

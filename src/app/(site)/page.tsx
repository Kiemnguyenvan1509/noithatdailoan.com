import Link from "next/link";
import { ArrowRight, BadgeCheck, Hammer, Phone, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { productMenu, site, telUrl } from "@/config/site";
import { demoPosts, demoProducts } from "@/data/demo";
import { ButtonLink } from "@/components/ui/Button";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { ProductCard } from "@/components/ui/ProductCard";
import { PostCard } from "@/components/ui/PostCard";
import { LeadForm } from "@/components/ui/LeadForm";
import { SmartImage } from "@/components/ui/SmartImage";

// Giai đoạn 1: trang chủ dựng bằng dữ liệu tạm (src/data/demo.ts) để duyệt bộ khung giao diện.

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

export default function HomePage() {
  const promo = demoProducts.filter((p) => p.isPromo).slice(0, 8);
  const latest = demoProducts.filter((p) => p.isNew);

  return (
    <>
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
              {[
                ["10+ năm", "kinh nghiệm"],
                ["10 năm", "bảo hành đến"],
                ["Miễn phí", "lắp đặt tại TP. Bà Rịa"],
              ].map(([v, l]) => (
                <div key={l}>
                  <dt className="text-2xl font-extrabold text-yellow md:text-3xl">{v}</dt>
                  <dd className="mt-1 text-xs text-beige/70">{l}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative aspect-[4/3.4] overflow-hidden rounded-xl2 bg-brown/40 shadow-2xl">
            <SmartImage src={null} alt="Tủ nhựa Đài Loan Huy Hoa" priority sizes="(max-width: 1024px) 100vw, 50vw" />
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
            {productMenu.map((c) => (
              <Link
                key={c.href}
                href={c.href}
                className="group w-40 shrink-0 snap-start overflow-hidden rounded-card border-2 border-transparent bg-white shadow-card transition hover:-translate-y-1 hover:border-yellow md:w-auto"
              >
                <div className="relative aspect-[4/3] bg-beige">
                  <SmartImage src={null} alt={c.label} />
                </div>
                <div className="flex items-center justify-between p-4">
                  <span className="font-bold text-ink">{c.label}</span>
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
              href={telUrl()}
              className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 font-bold text-white hover:bg-espresso"
            >
              <Phone className="size-4" /> Gọi ngay {site.hotlineDisplay}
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

      {/* TIN TỨC */}
      <section className="bg-beige py-16 md:py-20">
        <div className="container-site">
          <SectionTitle label="Kinh nghiệm chọn nội thất" title="TIN TỨC" />
          <div className="grid gap-5 lg:grid-cols-2">
            <PostCard post={demoPosts[0]} variant="featured" />
            <div className="flex flex-col gap-4">
              {demoPosts.slice(1).map((p) => (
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
              <a href={telUrl(site.hotline2)} className="font-bold text-yellow">
                {site.hotline2Display}
              </a>{" "}
              |{" "}
              <a href={telUrl(site.hotline)} className="font-bold text-yellow">
                {site.hotlineDisplay}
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

import { getContact } from "@/lib/settings";
import { formatPhone, telHref } from "@/lib/contact";
import Link from "next/link";
import { MapPin, Phone, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { getCategoryContext, getProduct, getRelatedProducts } from "@/lib/catalog";
import { sizeChips } from "@/lib/queries";
import { Breadcrumb, type Crumb } from "@/components/ui/PageBanner";
import { ProductCard } from "@/components/ui/ProductCard";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { ProductGallery } from "../ProductGallery";
import { ZaloOrderButton } from "../ZaloOrderButton";
import { ProductTabs } from "../ProductTabs";
import { JsonLd, breadcrumbSchema, productSchema } from "../JsonLd";

const FEATURES = ["Nhựa ABS lõi rỗng 2 lớp", "Chống nước", "Chống mối mọt", "Không cong vênh"];

const DEFAULT_DESCRIPTION = `
<p>Sản phẩm nội thất nhựa Đài Loan của Huy Hoa được làm từ <strong>nhựa ABS lõi rỗng 2 lớp</strong> siêu cứng, chịu lực tốt và không bay màu.</p>
<ul>
<li>Chống nước, chống mối mọt, chống ẩm mốc, không cong vênh – phù hợp khí hậu nóng ẩm.</li>
<li>Trọng lượng nhẹ, dễ vận chuyển và lắp đặt; bề mặt nhẵn bóng, dễ vệ sinh.</li>
<li>Nhiều màu sắc từ trắng, kem đến vân gỗ; nhận làm theo kích thước riêng.</li>
</ul>
<p>Gửi mẫu và kích thước qua Zalo để được tư vấn và báo giá nhanh nhất.</p>
`.trim();

export async function ProductView({ slug }: { slug: string }) {
  const c = await getContact();
  const product = await getProduct(slug);
  if (!product) return null;

  const [ctx, related] = await Promise.all([
    product.category ? getCategoryContext(product.category.slug) : null,
    getRelatedProducts(product.id, product.categoryId, 4),
  ]);

  const crumbs: Crumb[] = [
    { label: "Sản phẩm", href: "/san-pham" },
    ...(ctx ? [...ctx.ancestors, ctx.category].map((c) => ({ label: c.name, href: `/${c.slug}` })) : []),
    { label: product.name },
  ];
  const sizes = [
    { label: "Ngang", value: product.width },
    { label: "Cao", value: product.height },
    { label: "Sâu", value: product.depth },
  ].filter((s) => s.value);

  return (
    <>
      <JsonLd data={[productSchema(product), breadcrumbSchema(crumbs, `/${product.slug}`)]} />
      <div className="container-site pt-6">
        <Breadcrumb items={crumbs} />
      </div>

      <section className="container-site grid gap-8 py-6 md:py-10 lg:grid-cols-2 lg:gap-12">
        <ProductGallery images={product.images} name={product.name} />

        <div className="min-w-0">
          {product.category && (
            <Link
              href={`/${product.category.slug}`}
              className="inline-block rounded-full bg-yellow px-3 py-1 text-xs font-bold text-ink uppercase hover:bg-yellow-hover"
            >
              {product.category.name}
            </Link>
          )}
          <h1 className="mt-3 text-3xl leading-tight md:text-4xl">{product.name}</h1>

          <div className="mt-4 flex flex-wrap gap-2">
            {product.isPromo && <span className="rounded-full bg-ink px-3 py-1 text-xs font-bold text-yellow">Đang ưu đãi</span>}
            {FEATURES.map((f) => (
              <span key={f} className="rounded-full bg-yellow-soft px-3 py-1 text-xs font-semibold text-espresso">
                {f}
              </span>
            ))}
          </div>

          {sizes.length > 0 && (
            <dl className="mt-6 grid grid-cols-3 gap-3">
              {sizes.map((s) => (
                <div key={s.label} className="rounded-xl border border-line bg-white px-3 py-3 text-center">
                  <dt className="text-xs text-body">{s.label}</dt>
                  <dd className="mt-1 text-sm font-extrabold text-ink md:text-base">{s.value}</dd>
                </div>
              ))}
            </dl>
          )}

          <p className="mt-6 text-lg">
            Giá: <span className="text-2xl font-extrabold text-brown">Liên hệ</span>
          </p>

          <div className="mt-5">
            <ZaloOrderButton productName={product.name} productPath={`/${product.slug}`} />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <a
              href={telHref(c.hotline)}
              className="flex h-12 items-center justify-center gap-2 rounded-full bg-ink text-sm font-bold text-white hover:bg-espresso"
            >
              <Phone className="size-4 shrink-0" /> <span className="whitespace-nowrap">Gọi {formatPhone(c.hotline)}</span>
            </a>
            <a
              href={c.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-12 items-center justify-center gap-2 rounded-full border border-brown text-sm font-bold text-brown hover:bg-brown hover:text-white"
            >
              <MapPin className="size-4" /> Chỉ đường<span className="hidden sm:inline">&nbsp;đến cửa hàng</span>
            </a>
          </div>

          <ul className="mt-6 grid gap-3 rounded-card bg-beige p-4 text-sm sm:grid-cols-3">
            <li className="flex items-start gap-2">
              <Truck className="mt-0.5 size-4 shrink-0 text-brown" /> Miễn phí vận chuyển & lắp đặt tại TP. Bà Rịa
            </li>
            <li className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-brown" /> Phiếu & tem bảo hành chính hãng
            </li>
            <li className="flex items-start gap-2">
              <Sparkles className="mt-0.5 size-4 shrink-0 text-brown" /> Nhận làm theo kích thước yêu cầu
            </li>
          </ul>
        </div>
      </section>

      <section className="container-site pb-12">
        <ProductTabs
          description={product.description || DEFAULT_DESCRIPTION}
          specs={[
            ...sizes.map((s) => [`Chiều ${s.label.toLowerCase()}`, s.value!] as [string, string]),
            ["Chất liệu", "Nhựa ABS lõi rỗng 2 lớp"],
            ["Màu sắc", product.colors.length ? product.colors.join(", ") : "Nhiều màu – liên hệ để chọn"],
            ["Danh mục", product.category?.name ?? "—"],
          ]}
        />
      </section>

      {related.length > 0 && (
        <section className="bg-beige py-14">
          <div className="container-site">
            <SectionTitle label="Có thể bạn quan tâm" title="Sản phẩm cùng loại" align="left" />
            <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

    </>
  );
}

export async function productMeta(slug: string) {
  const p = await getProduct(slug);
  if (!p) return null;
  const chips = sizeChips(p).join(", ");
  return {
    title: p.seoTitle || p.name,
    description:
      p.seoDesc ||
      `${p.name}${chips ? ` (${chips})` : ""} – nội thất nhựa Đài Loan Huy Hoa: chống nước, chống mối mọt. Miễn phí lắp đặt tại TP. Bà Rịa.`,
    image: p.images[0]?.url,
  };
}

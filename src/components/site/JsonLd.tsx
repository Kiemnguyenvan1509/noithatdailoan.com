import { absUrl, jsonLd } from "@/lib/seo";
import { site } from "@/config/site";
import type { Contact } from "@/lib/contact";
import type { Crumb } from "@/components/ui/PageBanner";

/** Chèn dữ liệu có cấu trúc schema.org (JSON-LD) – giúp Google hiểu cửa hàng, sản phẩm, bài viết. */
export function JsonLd({ data }: { data: object | object[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(data)} />;
}

const ORG_ID = () => absUrl("/#cua-hang");

/** Cửa hàng (hiện trên Google Maps / tìm kiếm địa phương "tủ nhựa Bà Rịa"). */
export function storeSchema(c: Contact, image?: string | null) {
  // Giờ làm việc dạng "08:00 – 18:00 hằng ngày" → 08:00–18:00, cả tuần
  const hours = c.workingHours.match(/(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})/);
  return {
    "@context": "https://schema.org",
    "@type": "FurnitureStore",
    "@id": ORG_ID(),
    name: site.name,
    url: absUrl("/"),
    description: site.description,
    telephone: c.hotline,
    email: c.email || undefined,
    image: image ? absUrl(image) : undefined,
    logo: absUrl("/icon.svg"),
    priceRange: "Liên hệ",
    address: {
      "@type": "PostalAddress",
      streetAddress: c.address,
      addressLocality: "Bà Rịa",
      addressRegion: "Bà Rịa – Vũng Tàu",
      addressCountry: "VN",
    },
    openingHoursSpecification: hours
      ? [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
            opens: hours[1].padStart(5, "0"),
            closes: hours[2].padStart(5, "0"),
          },
        ]
      : undefined,
    sameAs: [c.facebook].filter((u) => u && !/facebook\.com\/?$/.test(u)),
    hasMap: c.mapUrl || undefined,
  };
}

/** Website + ô tìm kiếm (Google có thể hiện hộp tìm kiếm của site). */
export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.name,
    url: absUrl("/"),
    inLanguage: "vi-VN",
    publisher: { "@id": ORG_ID() },
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${absUrl("/tim-kiem")}?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbSchema(crumbs: Crumb[], currentPath: string) {
  const items = [{ label: "Trang chủ", href: "/" }, ...crumbs];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      item: absUrl(c.href ?? currentPath),
    })),
  };
}

const stripHtml = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

export function productSchema(p: {
  name: string;
  slug: string;
  description: string | null;
  images: { url: string }[];
  category?: { name: string } | null;
  width: string | null;
  height: string | null;
  depth: string | null;
  colors: string[];
}) {
  const props = [
    p.width && { name: "Chiều ngang", value: p.width },
    p.height && { name: "Chiều cao", value: p.height },
    p.depth && { name: "Chiều sâu", value: p.depth },
    { name: "Chất liệu", value: "Nhựa ABS lõi rỗng 2 lớp" },
  ].filter(Boolean) as { name: string; value: string }[];
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    url: absUrl(`/${p.slug}`),
    sku: p.slug,
    image: p.images.map((i) => absUrl(i.url)),
    description: p.description
      ? stripHtml(p.description).slice(0, 500)
      : `${p.name} – nội thất nhựa Đài Loan Huy Hoa: nhựa ABS lõi rỗng 2 lớp, chống nước, chống mối mọt, không cong vênh.`,
    brand: { "@type": "Brand", name: "Huy Hoa" },
    category: p.category?.name,
    material: "Nhựa ABS",
    color: p.colors.length ? p.colors.join(", ") : undefined,
    additionalProperty: props.map((x) => ({ "@type": "PropertyValue", ...x })),
    // Không khai báo giá (offers) vì giá báo theo yêu cầu – tránh dữ liệu sai lệch với Google
  };
}

export function articleSchema(p: {
  title: string;
  slug: string;
  excerpt: string | null;
  thumbnail: string | null;
  publishedAt: Date;
  updatedAt: Date;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: p.title.slice(0, 110),
    description: p.excerpt ?? undefined,
    image: p.thumbnail ? [absUrl(p.thumbnail)] : undefined,
    datePublished: p.publishedAt.toISOString(),
    dateModified: p.updatedAt.toISOString(),
    mainEntityOfPage: absUrl(`/${p.slug}`),
    inLanguage: "vi-VN",
    author: { "@type": "Organization", name: site.name, url: absUrl("/") },
    publisher: { "@id": ORG_ID() },
  };
}

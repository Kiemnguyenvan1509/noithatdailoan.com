import Link from "next/link";
import { getCategoryContext, listProducts } from "@/lib/catalog";
import { PageBanner } from "@/components/ui/PageBanner";
import { ProductListing, type ListingQuery } from "../ProductListing";
import { CtaStrip } from "../CtaStrip";
import { JsonLd, breadcrumbSchema } from "../JsonLd";

export async function CategoryView({ slug, query }: { slug: string; query: ListingQuery }) {
  const ctx = await getCategoryContext(slug);
  if (!ctx) return null;
  const result = await listProducts({ ...query, categoryIds: ctx.ids });

  const crumbs = [
    { label: "Sản phẩm", href: "/san-pham" },
    ...ctx.ancestors.map((a) => ({ label: a.name, href: `/${a.slug}` })),
    { label: ctx.category.name },
  ];

  return (
    <>
      <JsonLd data={breadcrumbSchema(crumbs, `/${slug}`)} />
      <PageBanner
        title={ctx.category.name}
        subtitle={`${ctx.category.name} nhựa Đài Loan Huy Hoa – chống nước, chống mối mọt, miễn phí lắp đặt tại TP. Bà Rịa.`}
        crumbs={crumbs}
      >
        {ctx.category.children.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {ctx.category.children.map((c) => (
              <Link
                key={c.id}
                href={`/${c.slug}`}
                className="rounded-full border border-white/25 px-4 py-1.5 text-sm font-semibold text-white transition hover:border-yellow hover:bg-yellow hover:text-ink"
              >
                {c.name}
              </Link>
            ))}
          </div>
        )}
      </PageBanner>
      <ProductListing basePath={`/${slug}`} tree={ctx.tree} activeSlug={slug} query={query} result={result} />
      <CtaStrip />
    </>
  );
}

export async function categoryMeta(slug: string) {
  const ctx = await getCategoryContext(slug);
  if (!ctx) return null;
  return {
    title: `${ctx.category.name} nhựa Đài Loan`,
    description: `Các mẫu ${ctx.category.name.toLowerCase()} nhựa Đài Loan tại Huy Hoa Bà Rịa: bền, chống nước, chống mối mọt, nhiều kích thước. Miễn phí lắp đặt tại TP. Bà Rịa.`,
  };
}

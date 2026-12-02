import type { Metadata } from "next";
import { Suspense } from "react";
import { PageBanner } from "@/components/ui/PageBanner";
import { ProductListing, parseListingQuery } from "@/components/site/ProductListing";
import { ListingSkeleton } from "@/components/site/ListingSkeleton";
import { CtaStrip } from "@/components/site/CtaStrip";
import { getCategoryTree, listProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Sản phẩm",
  description: "Tủ quần áo, tủ bếp, tủ giày, giường, kệ tivi, bàn học nhựa Đài Loan – Huy Hoa Bà Rịa.",
  alternates: { canonical: "/san-pham" },
};

export default function ProductsPage(props: PageProps<"/san-pham">) {
  return (
    <>
      <PageBanner
        title="Sản phẩm"
        subtitle="Nội thất nhựa Đài Loan bền đẹp cho mọi không gian sống"
        crumbs={[{ label: "Sản phẩm" }]}
      />
      <Suspense fallback={<ListingSkeleton />}>
        <Listing searchParams={props.searchParams} />
      </Suspense>
      <CtaStrip />
    </>
  );
}

async function Listing({ searchParams }: { searchParams: PageProps<"/san-pham">["searchParams"] }) {
  const query = parseListingQuery(await searchParams);
  const [tree, result] = await Promise.all([getCategoryTree(), listProducts(query)]);
  return <ProductListing basePath="/san-pham" tree={tree} query={query} result={result} />;
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { PageBanner } from "@/components/ui/PageBanner";
import { ProductListing, parseListingQuery } from "@/components/site/ProductListing";
import { ListingSkeleton } from "@/components/site/ListingSkeleton";
import { CtaStrip } from "@/components/site/CtaStrip";
import { getCategoryTree, listProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Khuyến mãi",
  description: "Các mẫu nội thất nhựa Đài Loan đang có ưu đãi tại Huy Hoa Bà Rịa.",
  alternates: { canonical: "/khuyen-mai" },
};

export default function PromoPage(props: PageProps<"/khuyen-mai">) {
  return (
    <>
      <PageBanner
        title="Khuyến mãi"
        subtitle="Ưu đãi đặc biệt – miễn phí vận chuyển & lắp đặt tại TP. Bà Rịa"
        crumbs={[{ label: "Khuyến mãi" }]}
      />
      <Suspense fallback={<ListingSkeleton />}>
        <Listing searchParams={props.searchParams} />
      </Suspense>
      <CtaStrip />
    </>
  );
}

async function Listing({ searchParams }: { searchParams: PageProps<"/khuyen-mai">["searchParams"] }) {
  const query = parseListingQuery(await searchParams);
  const [tree, result] = await Promise.all([getCategoryTree(), listProducts({ ...query, promoOnly: true })]);
  return <ProductListing basePath="/khuyen-mai" tree={tree} query={query} result={result} />;
}

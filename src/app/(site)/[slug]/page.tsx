import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getAllSlugs, resolveSlug } from "@/lib/catalog";
import { parseListingQuery } from "@/components/site/ProductListing";
import { DetailSkeleton } from "@/components/site/ListingSkeleton";
import { CategoryView, categoryMeta } from "@/components/site/views/CategoryView";
import { ProductView, productMeta } from "@/components/site/views/ProductView";
import { PostView, postMeta } from "@/components/site/views/PostView";
import { PolicyView, pageMeta } from "@/components/site/views/PolicyView";

/**
 * Giữ cấu trúc URL một cấp của web cũ (/tu-quan-ao, /tu-nhua-dai-loan-3-canh, /chinh-sach-bao-hanh…).
 * Slug được tra lần lượt: danh mục → sản phẩm → bài viết → trang tĩnh.
 */

export async function generateStaticParams() {
  const slugs = await getAllSlugs();
  // Cache Components bắt buộc ít nhất 1 tham số. Database còn trống (deploy lần đầu) thì dùng
  // một slug giữ chỗ – không khớp dữ liệu nào nên trang đó trả 404.
  return slugs.length ? slugs.map((slug) => ({ slug })) : [{ slug: "__placeholder__" }];
}

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const kind = await resolveSlug(slug);
  const meta =
    kind === "category"
      ? await categoryMeta(slug)
      : kind === "product"
        ? await productMeta(slug)
        : kind === "post"
          ? await postMeta(slug)
          : kind === "page"
            ? await pageMeta(slug)
            : null;
  if (!meta) return { title: "Không tìm thấy trang" };
  const image = "image" in meta ? (meta.image as string | undefined) : undefined;
  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: `/${slug}` },
    openGraph: {
      title: meta.title,
      description: meta.description,
      type: kind === "post" ? "article" : "website",
      // Không có ảnh riêng thì dùng ảnh chia sẻ mặc định của cửa hàng
      images: [image ?? "/images/og-default.jpg"],
    },
  };
}

export default function SlugPage(props: PageProps<"/[slug]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <SlugContent {...props} />
    </Suspense>
  );
}

async function SlugContent({ params, searchParams }: PageProps<"/[slug]">) {
  const { slug } = await params;
  const kind = await resolveSlug(slug);

  let view: React.ReactNode = null;
  if (kind === "category") {
    const query = parseListingQuery(await searchParams);
    view = await CategoryView({ slug, query });
  } else if (kind === "product") {
    view = await ProductView({ slug });
  } else if (kind === "post") {
    view = await PostView({ slug });
  } else if (kind === "page") {
    view = await PolicyView({ slug });
  }

  if (!view) notFound();
  return view;
}

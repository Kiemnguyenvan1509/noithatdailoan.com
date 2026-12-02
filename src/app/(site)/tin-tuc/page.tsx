import { getContact } from "@/lib/settings";
import { formatPhone, telHref } from "@/lib/contact";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Phone, Search } from "lucide-react";
import { getAllPosts, getAllProducts, getCategoryTree, POSTS_PER_PAGE } from "@/lib/catalog";
import { PageBanner } from "@/components/ui/PageBanner";
import { PostCard } from "@/components/ui/PostCard";
import { Pagination } from "@/components/ui/Pagination";
import { SmartImage } from "@/components/ui/SmartImage";
import { ListingSkeleton } from "@/components/site/ListingSkeleton";

export const metadata: Metadata = {
  title: "Tin tức",
  description: "Kinh nghiệm chọn nội thất nhựa Đài Loan, mẹo bố trí không gian sống và cập nhật mới từ Huy Hoa Bà Rịa.",
  alternates: { canonical: "/tin-tuc" },
};

export default function NewsPage(props: PageProps<"/tin-tuc">) {
  return (
    <>
      <PageBanner
        title="Tin tức"
        subtitle="Kinh nghiệm chọn nội thất nhựa Đài Loan, mẹo bố trí không gian sống và cập nhật từ Huy Hoa."
        crumbs={[{ label: "Tin tức" }]}
      />
      <Suspense fallback={<ListingSkeleton />}>
        <NewsList searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}

async function NewsList({ searchParams }: { searchParams: PageProps<"/tin-tuc">["searchParams"] }) {
  const c = await getContact();
  const sp = await searchParams;
  const pageParam = Number(Array.isArray(sp.trang) ? sp.trang[0] : sp.trang) || 1;
  const [posts, products, tree] = await Promise.all([getAllPosts(), getAllProducts(), getCategoryTree()]);

  const totalPages = Math.max(1, Math.ceil(posts.length / POSTS_PER_PAGE));
  const page = Math.min(Math.max(1, pageParam), totalPages);
  const items = posts.slice((page - 1) * POSTS_PER_PAGE, page * POSTS_PER_PAGE);
  const [featured, ...rest] = items;
  const featuredProducts = products.filter((p) => p.isNew).slice(0, 3);

  return (
    <div className="container-site grid gap-8 py-10 md:py-14 lg:grid-cols-[1fr_320px]">
      <div>
        {featured ? (
          <>
            {page === 1 ? (
              <div className="mb-6">
                <PostCard post={featured} variant="featured" />
              </div>
            ) : null}
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {(page === 1 ? rest : items).map((p) => (
                <PostCard key={p.slug} post={p} />
              ))}
            </div>
          </>
        ) : (
          <p className="rounded-card bg-white p-10 text-center shadow-card">Chưa có bài viết nào.</p>
        )}
        <Pagination page={page} totalPages={totalPages} hrefFor={(p) => (p > 1 ? `/tin-tuc?trang=${p}` : "/tin-tuc")} />
      </div>

      <aside className="space-y-5 self-start lg:sticky lg:top-24">
        <form action="/tim-kiem" className="relative rounded-card bg-white p-4 shadow-card" role="search">
          <p className="mb-2 text-sm font-extrabold text-ink">Tìm kiếm</p>
          <input
            name="q"
            type="search"
            placeholder="Nhập từ khóa..."
            className="h-11 w-full rounded-full border border-line bg-cream pr-10 pl-4 text-sm outline-none focus:border-yellow focus:ring-2 focus:ring-yellow/40"
          />
          <button type="submit" aria-label="Tìm" className="absolute right-7 bottom-7 text-body">
            <Search className="size-4" />
          </button>
        </form>

        <div className="rounded-card bg-white p-4 shadow-card">
          <p className="mb-3 text-sm font-extrabold text-ink">Danh mục sản phẩm</p>
          <ul className="space-y-1 text-sm">
            {tree.map((c) => (
              <li key={c.id}>
                <Link href={`/${c.slug}`} className="block rounded-lg px-2 py-1.5 hover:bg-beige hover:text-ink">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {featuredProducts.length > 0 && (
          <div className="rounded-card bg-white p-4 shadow-card">
            <p className="mb-3 text-sm font-extrabold text-ink">Sản phẩm nổi bật</p>
            <ul className="space-y-3">
              {featuredProducts.map((p) => (
                <li key={p.id}>
                  <Link href={`/${p.slug}`} className="group flex items-center gap-3">
                    <span className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-beige">
                      <SmartImage src={p.image} alt={p.name} sizes="64px" />
                    </span>
                    <span className="text-sm leading-snug font-semibold text-ink group-hover:text-brown">{p.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="rounded-card bg-ink p-5 text-sm text-beige/80">
          <p className="text-xs font-bold tracking-wider text-yellow uppercase">Tư vấn miễn phí</p>
          <p className="mt-2 font-bold text-white">Cần tư vấn kích thước & báo giá tại Bà Rịa?</p>
          <a
            href={telHref(c.hotline)}
            className="mt-4 flex h-11 items-center justify-center gap-2 rounded-full bg-yellow font-bold text-ink hover:bg-yellow-hover"
          >
            <Phone className="size-4" /> {formatPhone(c.hotline)}
          </a>
        </div>
      </aside>
    </div>
  );
}

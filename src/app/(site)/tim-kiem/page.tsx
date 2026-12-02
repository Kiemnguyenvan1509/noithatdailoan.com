import type { Metadata } from "next";
import { Suspense } from "react";
import { Search } from "lucide-react";
import { search } from "@/lib/catalog";
import { PageBanner } from "@/components/ui/PageBanner";
import { ProductCard } from "@/components/ui/ProductCard";
import { PostCard } from "@/components/ui/PostCard";
import { ListingSkeleton } from "@/components/site/ListingSkeleton";

export const metadata: Metadata = {
  title: "Tìm kiếm",
  robots: { index: false, follow: true },
};

export default function SearchPage(props: PageProps<"/tim-kiem">) {
  return (
    <>
      <PageBanner title="Tìm kiếm" crumbs={[{ label: "Tìm kiếm" }]}>
        <Suspense>
          <SearchBox searchParams={props.searchParams} />
        </Suspense>
      </PageBanner>
      <Suspense fallback={<ListingSkeleton />}>
        <Results searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}

async function getQ(searchParams: PageProps<"/tim-kiem">["searchParams"]) {
  const sp = await searchParams;
  return String(Array.isArray(sp.q) ? sp.q[0] : (sp.q ?? "")).slice(0, 100).trim();
}

async function SearchBox({ searchParams }: { searchParams: PageProps<"/tim-kiem">["searchParams"] }) {
  const q = await getQ(searchParams);
  return (
    <form action="/tim-kiem" role="search" className="relative mt-6 max-w-xl">
      <input
        name="q"
        type="search"
        defaultValue={q}
        placeholder="VD: tủ quần áo 3 cánh, tủ bếp, bàn học..."
        className="h-13 w-full rounded-full bg-white pr-14 pl-5 text-ink outline-none focus:ring-4 focus:ring-yellow/50"
        autoFocus={!q}
      />
      <button
        type="submit"
        aria-label="Tìm"
        className="absolute top-1.5 right-1.5 flex size-10 items-center justify-center rounded-full bg-yellow text-ink"
      >
        <Search className="size-5" />
      </button>
    </form>
  );
}

async function Results({ searchParams }: { searchParams: PageProps<"/tim-kiem">["searchParams"] }) {
  const q = await getQ(searchParams);
  if (!q) {
    return <p className="container-site py-14 text-center">Nhập từ khóa để tìm sản phẩm và bài viết.</p>;
  }
  const { products, posts } = await search(q);

  return (
    <div className="container-site space-y-12 py-10 md:py-14">
      <p>
        Kết quả cho <strong className="text-ink">“{q}”</strong>: {products.length} sản phẩm, {posts.length} bài viết
      </p>
      {products.length > 0 && (
        <section>
          <h2 className="mb-5 text-2xl">Sản phẩm</h2>
          <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
      {posts.length > 0 && (
        <section>
          <h2 className="mb-5 text-2xl">Bài viết</h2>
          <div className="grid gap-5 md:grid-cols-3">
            {posts.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </section>
      )}
      {products.length + posts.length === 0 && (
        <div className="rounded-card bg-white p-10 text-center shadow-card">
          <p className="text-lg font-bold text-ink">Không tìm thấy kết quả phù hợp</p>
          <p className="mt-2 text-sm">Thử từ khóa ngắn hơn, ví dụ “tủ bếp” hoặc “3 cánh”.</p>
        </div>
      )}
    </div>
  );
}

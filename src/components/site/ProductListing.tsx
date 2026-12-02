import Link from "next/link";
import { Check, SlidersHorizontal } from "lucide-react";
import { ProductCard } from "@/components/ui/ProductCard";
import { Pagination } from "@/components/ui/Pagination";
import { ButtonLink } from "@/components/ui/Button";
import { SORTS, WIDTH_BUCKETS, type CategoryNode, type ProductListItem } from "@/lib/catalog";
import { cn } from "@/lib/cn";

export type ListingQuery = { width?: string; sort?: string; page?: number };

type Props = {
  basePath: string; // "/san-pham", "/tu-quan-ao", "/khuyen-mai"
  tree: CategoryNode[];
  activeSlug?: string;
  query: ListingQuery;
  result: { items: ProductListItem[]; total: number; page: number; totalPages: number };
};

/** Tạo URL giữ các bộ lọc hiện tại, thay đổi một vài tham số. */
function buildHref(basePath: string, query: ListingQuery, patch: Partial<ListingQuery>) {
  const next = { ...query, ...patch };
  const sp = new URLSearchParams();
  if (next.width) sp.set("ngang", next.width);
  if (next.sort && next.sort !== "mac-dinh") sp.set("sap-xep", next.sort);
  if (next.page && next.page > 1) sp.set("trang", String(next.page));
  const qs = sp.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

/** Đọc searchParams (tiếng Việt không dấu) thành ListingQuery. */
export function parseListingQuery(sp: Record<string, string | string[] | undefined>): ListingQuery {
  const one = (k: string) => (Array.isArray(sp[k]) ? sp[k]![0] : (sp[k] as string | undefined));
  const page = Number(one("trang"));
  return {
    width: WIDTH_BUCKETS.some((b) => b.key === one("ngang")) ? one("ngang") : undefined,
    sort: SORTS.some((s) => s.key === one("sap-xep")) ? one("sap-xep") : undefined,
    page: Number.isFinite(page) && page > 1 ? Math.floor(page) : undefined,
  };
}

export function ProductListing({ basePath, tree, activeSlug, query, result }: Props) {
  const filters = (
    <div className="space-y-6">
      <div>
        <h2 className="mb-3 text-sm font-extrabold text-brown uppercase">Danh mục</h2>
        <ul className="space-y-1 text-sm">
          <li>
            <Link href="/san-pham" className={catCls(!activeSlug && basePath === "/san-pham")}>
              Tất cả sản phẩm
            </Link>
          </li>
          {tree.map((c) => (
            <li key={c.id}>
              <Link href={`/${c.slug}`} className={catCls(activeSlug === c.slug, true)}>
                {c.name}
              </Link>
              {c.children.length > 0 && (
                <ul className="mt-1 mb-2 ml-3 space-y-1 border-l border-line pl-3">
                  {c.children.map((s) => (
                    <li key={s.id}>
                      <Link href={`/${s.slug}`} className={catCls(activeSlug === s.slug)}>
                        {s.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
          <li className="pt-2">
            <Link href="/khuyen-mai" className={catCls(basePath === "/khuyen-mai", true)}>
              <span className="mr-1.5 rounded-full bg-yellow px-1.5 py-0.5 text-[10px] text-ink">HOT</span>
              Đang khuyến mãi
            </Link>
          </li>
        </ul>
      </div>
      <div>
        <h2 className="mb-3 text-sm font-extrabold text-brown uppercase">Chiều ngang</h2>
        <div className="flex flex-wrap gap-2">
          {WIDTH_BUCKETS.map((b) => {
            const active = query.width === b.key;
            return (
              <Link
                key={b.key}
                href={buildHref(basePath, query, { width: active ? undefined : b.key, page: undefined })}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                  active ? "border-yellow bg-yellow text-ink" : "border-line bg-white text-body hover:border-yellow",
                )}
                scroll={false}
              >
                {active && <Check className="size-3.5" />}
                {b.label}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className="container-site grid gap-8 py-10 md:py-14 lg:grid-cols-[260px_1fr]">
      {/* Bộ lọc: sidebar trên desktop, gập lại trên mobile */}
      <aside className="hidden self-start rounded-card bg-white p-5 shadow-card lg:sticky lg:top-24 lg:block">{filters}</aside>
      <details className="group rounded-card bg-white shadow-card lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between p-4 font-bold text-ink">
          <span className="flex items-center gap-2">
            <SlidersHorizontal className="size-4 text-brown" /> Bộ lọc & danh mục
          </span>
          <span className="text-sm text-brown group-open:hidden">Mở</span>
          <span className="hidden text-sm text-brown group-open:inline">Đóng</span>
        </summary>
        <div className="border-t border-line p-4">{filters}</div>
      </details>

      <div>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-card bg-white px-4 py-3 shadow-card">
          <p className="text-sm">
            Hiển thị <strong className="text-ink">{result.total}</strong> sản phẩm
          </p>
          <div className="flex flex-wrap gap-1.5">
            {SORTS.map((s) => {
              const active = (query.sort ?? "mac-dinh") === s.key;
              return (
                <Link
                  key={s.key}
                  href={buildHref(basePath, query, { sort: s.key, page: undefined })}
                  scroll={false}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-xs font-semibold transition",
                    active ? "bg-brown text-white" : "bg-beige text-body hover:bg-yellow-soft",
                  )}
                >
                  {s.label}
                </Link>
              );
            })}
          </div>
        </div>

        <h2 className="sr-only">Danh sách sản phẩm</h2>
        {result.items.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 md:gap-5 xl:grid-cols-3">
            {result.items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="rounded-card bg-white p-10 text-center shadow-card">
            <p className="text-lg font-bold text-ink">Chưa có sản phẩm phù hợp</p>
            <p className="mt-2 text-sm">Thử bỏ bớt bộ lọc, hoặc nhắn Zalo để Huy Hoa tư vấn mẫu theo kích thước của bạn.</p>
            <div className="mt-5 flex justify-center gap-3">
              <ButtonLink href={basePath} variant="outline" size="sm">
                Bỏ bộ lọc
              </ButtonLink>
              <ButtonLink href="/san-pham" size="sm">
                Xem tất cả
              </ButtonLink>
            </div>
          </div>
        )}

        <Pagination
          page={result.page}
          totalPages={result.totalPages}
          hrefFor={(p) => buildHref(basePath, query, { page: p })}
        />
      </div>
    </div>
  );
}

function catCls(active: boolean, bold = false) {
  return cn(
    "flex items-center rounded-lg px-2 py-1.5 transition hover:bg-beige hover:text-ink",
    bold ? "font-semibold text-ink" : "text-body",
    active && "bg-yellow-soft font-bold text-espresso",
  );
}

import Link from "next/link";
import { Check, ChevronDown, ChevronRight, Flame, LayoutGrid, SlidersHorizontal } from "lucide-react";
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
  const allActive = !activeSlug && basePath === "/san-pham";
  const filters = (
    <div className="space-y-6">
      <nav aria-label="Danh mục sản phẩm">
        <h2 className="eyebrow mb-3 text-brown">Danh mục</h2>
        <ul className="space-y-0.5 text-[15px]">
          <li>
            <Link href="/san-pham" aria-current={allActive ? "page" : undefined} className={catCls(allActive, true)}>
              <span className={iconBox(allActive)}>
                <LayoutGrid className="size-4" />
              </span>
              Tất cả sản phẩm
            </Link>
          </li>
          {tree.map((c) => {
            const selfActive = activeSlug === c.slug;
            const childActive = c.children.some((s) => s.slug === activeSlug);
            if (c.children.length === 0) {
              return (
                <li key={c.id}>
                  <Link href={`/${c.slug}`} aria-current={selfActive ? "page" : undefined} className={catCls(selfActive, true)}>
                    <span className={dotCls(selfActive)} />
                    {c.name}
                  </Link>
                </li>
              );
            }
            // Nhóm có danh mục con: gập/mở bằng <details> (không cần JS), tự mở khi đang ở nhóm đó
            return (
              <li key={c.id}>
                <details open={selfActive || childActive} className="group/cat">
                  <summary className="flex cursor-pointer list-none items-center gap-1 [&::-webkit-details-marker]:hidden">
                    <Link
                      href={`/${c.slug}`}
                      aria-current={selfActive ? "page" : undefined}
                      className={cn(catCls(selfActive, true), "flex-1")}
                    >
                      <span className={dotCls(selfActive || childActive)} />
                      {c.name}
                      <span className={cn("ml-auto text-xs font-medium", selfActive ? "text-white/60" : "text-body/50")}>{c.children.length}</span>
                    </Link>
                    <span
                      aria-hidden
                      className="flex size-8 shrink-0 items-center justify-center rounded-lg text-body/60 transition hover:bg-beige hover:text-ink"
                    >
                      <ChevronDown className="size-4 transition-transform duration-200 group-open/cat:rotate-180" />
                    </span>
                  </summary>
                  <ul className="relative mt-0.5 mb-1.5 ml-[18px] space-y-0.5 pl-4 before:absolute before:inset-y-1 before:left-0 before:w-px before:bg-line">
                    {c.children.map((s) => {
                      const active = activeSlug === s.slug;
                      return (
                        <li key={s.id}>
                          <Link
                            href={`/${s.slug}`}
                            aria-current={active ? "page" : undefined}
                            className={cn(
                              "relative flex items-center rounded-lg px-3 py-2 text-sm transition-colors",
                              active
                                ? "bg-yellow-soft/70 font-bold text-espresso before:absolute before:top-1/2 before:-left-4 before:h-5 before:w-[3px] before:-translate-y-1/2 before:rounded-full before:bg-yellow"
                                : "text-body hover:bg-cream hover:text-ink",
                            )}
                          >
                            {s.name}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </details>
              </li>
            );
          })}
        </ul>
        <Link
          href="/khuyen-mai"
          aria-current={basePath === "/khuyen-mai" ? "page" : undefined}
          className={cn(
            "group mt-4 flex items-center gap-3 rounded-2xl border p-3 transition-colors",
            basePath === "/khuyen-mai"
              ? "border-yellow bg-yellow"
              : "border-yellow/50 bg-yellow-soft/50 hover:border-yellow hover:bg-yellow-soft",
          )}
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-ink text-yellow">
            <Flame className="size-4" />
          </span>
          <span className="flex-1">
            <span className="block text-sm font-bold text-ink">Đang khuyến mãi</span>
            <span className="block text-xs text-body">Xem các mẫu đang ưu đãi</span>
          </span>
          <ChevronRight className="size-4 text-ink transition-transform group-hover:translate-x-0.5" />
        </Link>
      </nav>
      <div className="border-t border-line pt-5">
        <h2 className="eyebrow mb-3 text-brown">Chiều ngang</h2>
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
    <div className="container-site grid gap-8 py-10 md:py-14 lg:grid-cols-[272px_1fr]">
      {/* Bộ lọc: sidebar trên desktop, gập lại trên mobile */}
      <aside className="hidden self-start rounded-card bg-white p-4 shadow-card ring-1 ring-line/60 lg:sticky lg:top-24 lg:block">{filters}</aside>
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
    "flex min-h-10 items-center gap-2.5 rounded-xl px-2.5 py-2 transition-colors",
    bold ? "font-semibold text-ink" : "text-body",
    active ? "bg-espresso font-bold text-white hover:bg-espresso" : "hover:bg-cream",
  );
}

/** Ô icon cho "Tất cả sản phẩm". */
function iconBox(active: boolean) {
  return cn(
    "flex size-7 shrink-0 items-center justify-center rounded-lg",
    active ? "bg-yellow text-ink" : "bg-beige text-brown",
  );
}

/** Chấm tròn trước tên danh mục cấp 1: vàng khi đang ở danh mục/nhóm đó. */
function dotCls(active: boolean) {
  return cn("ml-2.5 mr-1 size-2 shrink-0 rounded-full transition-colors", active ? "bg-yellow" : "bg-line");
}

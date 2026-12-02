import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

type Props = { page: number; totalPages: number; hrefFor: (page: number) => string };

export function Pagination({ page, totalPages, hrefFor }: Props) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
  );
  const item = "flex size-10 items-center justify-center rounded-full text-sm font-bold transition";
  return (
    <nav aria-label="Phân trang" className="mt-10 flex items-center justify-center gap-2">
      {page > 1 && (
        <Link href={hrefFor(page - 1)} className={cn(item, "bg-white text-ink shadow-card hover:bg-beige")} aria-label="Trang trước">
          <ChevronLeft className="size-4" />
        </Link>
      )}
      {pages.map((p, i) => (
        <span key={p} className="contents">
          {i > 0 && p - pages[i - 1] > 1 && <span className="px-1 text-body">…</span>}
          <Link
            href={hrefFor(p)}
            aria-current={p === page ? "page" : undefined}
            className={cn(item, p === page ? "bg-yellow text-ink" : "bg-white text-ink shadow-card hover:bg-beige")}
          >
            {p}
          </Link>
        </span>
      ))}
      {page < totalPages && (
        <Link href={hrefFor(page + 1)} className={cn(item, "bg-white text-ink shadow-card hover:bg-beige")} aria-label="Trang sau">
          <ChevronRight className="size-4" />
        </Link>
      )}
    </nav>
  );
}

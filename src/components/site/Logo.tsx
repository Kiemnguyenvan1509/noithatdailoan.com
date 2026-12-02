import Link from "next/link";
import { House } from "lucide-react";
import { cn } from "@/lib/cn";
import { site } from "@/config/site";

/** Logo tạm (chữ). Thay bằng file logo thật của khách khi có. */
export function Logo({ light, className }: { light?: boolean; className?: string }) {
  return (
    <Link href="/" className={cn("flex shrink-0 items-center gap-2.5 whitespace-nowrap", className)} aria-label={site.name}>
      <span className="flex size-10 items-center justify-center rounded-xl bg-yellow text-ink">
        <House className="size-5" strokeWidth={2.4} />
      </span>
      <span className="leading-none">
        <span className={cn("block text-xl font-extrabold tracking-tight", light ? "text-white" : "text-brown")}>
          {site.shortName}
        </span>
        <span className={cn("mt-1 block text-[11px] font-medium", light ? "text-yellow" : "text-body")}>
          {site.tagline}
        </span>
      </span>
    </Link>
  );
}

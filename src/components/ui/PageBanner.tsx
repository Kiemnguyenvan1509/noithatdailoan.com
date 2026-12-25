import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Fragment, type ReactNode } from "react";

export type Crumb = { label: string; href?: string };

export function Breadcrumb({ items, light }: { items: Crumb[]; light?: boolean }) {
  const all = [{ label: "Trang chủ", href: "/" }, ...items];
  return (
    <nav aria-label="Breadcrumb" className="text-[13px]">
      <ol className="flex flex-wrap items-center gap-1">
        {all.map((c, i) => {
          const last = i === all.length - 1;
          return (
            <Fragment key={i}>
              <li>
                {c.href && !last ? (
                  <Link href={c.href} className={light ? "text-white/70 hover:text-yellow" : "text-body hover:text-brown"}>
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current={last ? "page" : undefined} className={light ? "font-semibold text-yellow" : "font-semibold text-brown"}>
                    {c.label}
                  </span>
                )}
              </li>
              {!last && <ChevronRight className={light ? "size-3.5 text-white/40" : "size-3.5 text-body/40"} />}
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}

/** Banner đầu trang con: nền espresso → đen. */
export function PageBanner({ title, subtitle, crumbs, children }: { title: string; subtitle?: string; crumbs: Crumb[]; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-espresso text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(40rem_20rem_at_90%_-20%,rgb(255_196_61/0.16),transparent_60%),linear-gradient(135deg,var(--color-espresso),var(--color-ink))]" />
      <div className="pointer-events-none absolute inset-0 [background-image:radial-gradient(rgb(255_255_255/0.06)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
      <div className="container-site relative py-10 md:py-16">
        <Breadcrumb items={crumbs} light />
        <h1 className="mt-3 text-3xl text-white md:text-5xl">{title}</h1>
        {subtitle && <p className="mt-3 max-w-2xl text-beige/80">{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}

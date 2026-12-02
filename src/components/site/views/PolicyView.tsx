import { getContact } from "@/lib/settings";
import { formatPhone, telHref } from "@/lib/contact";
import Link from "next/link";
import { FileText, Phone } from "lucide-react";
import { getPage } from "@/lib/catalog";
import { policyLinks } from "@/config/site";
import { PageBanner } from "@/components/ui/PageBanner";
import { cn } from "@/lib/cn";
import { JsonLd, breadcrumbSchema } from "../JsonLd";

/** Trang tĩnh (chính sách…). Các trang chính sách có menu bên trái để chuyển qua lại. */
export async function PolicyView({ slug }: { slug: string }) {
  const c = await getContact();
  const page = await getPage(slug);
  if (!page) return null;
  const isPolicy = policyLinks.some((l) => l.href === `/${slug}`);

  const crumbs = [...(isPolicy ? [{ label: "Chính sách" }] : []), { label: page.title }];

  return (
    <>
      <JsonLd data={breadcrumbSchema(crumbs, `/${slug}`)} />
      <PageBanner title={page.title} crumbs={crumbs} />
      <div className={cn("container-site gap-8 py-10 md:py-14", isPolicy && "grid lg:grid-cols-[280px_1fr]")}>
        {isPolicy && (
          <aside className="self-start lg:sticky lg:top-24">
            <nav className="no-scrollbar flex gap-2 overflow-x-auto lg:flex-col" aria-label="Chính sách">
              {policyLinks.map((l) => {
                const active = l.href === `/${slug}`;
                return (
                  <Link
                    key={l.href}
                    href={l.href}
                    className={cn(
                      "flex shrink-0 items-center gap-2 rounded-xl border-l-4 px-4 py-3 text-sm font-semibold transition",
                      active ? "border-yellow bg-brown text-white" : "border-transparent bg-white text-ink shadow-card hover:bg-beige",
                    )}
                  >
                    <FileText className={cn("size-4", active ? "text-yellow" : "text-brown")} /> {l.label}
                  </Link>
                );
              })}
            </nav>
            <div className="mt-4 hidden rounded-card bg-ink p-5 text-sm text-beige/80 lg:block">
              <p className="font-bold text-yellow">Cần hỗ trợ bảo hành?</p>
              <p className="mt-1">Hotline/Zalo</p>
              <a href={telHref(c.hotline)} className="mt-2 flex items-center gap-2 text-lg font-extrabold text-white">
                <Phone className="size-4 text-yellow" /> {formatPhone(c.hotline)}
              </a>
            </div>
          </aside>
        )}
        <article className="rounded-xl2 bg-white p-6 shadow-card md:p-10">
          <div className="prose-content max-w-3xl" dangerouslySetInnerHTML={{ __html: page.content }} />
        </article>
      </div>
    </>
  );
}

export async function pageMeta(slug: string) {
  const p = await getPage(slug);
  if (!p) return null;
  return { title: p.seoTitle || p.title, description: p.seoDesc ?? undefined };
}

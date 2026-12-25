"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, ChevronRight, Menu, Phone, Search, X } from "lucide-react";
import { mainNav, productMenu } from "@/config/site";
import { formatPhone, telHref, zaloHref } from "@/lib/contact";
import { useContact } from "./ContactContext";
import { cn } from "@/lib/cn";
import { ZaloIcon } from "@/components/ui/icons";
import { Logo } from "./Logo";

export function Header() {
  const c = useContact();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Đóng menu khi chuyển trang (cập nhật state trong lúc render theo khuyến nghị của React).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMobileOpen(false);
    setMegaOpen(false);
  }

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
  }, [mobileOpen]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  // MobileMenu đặt ngoài <header>: backdrop-blur của header tạo containing block,
  // khiến phần tử `fixed` bên trong bị co theo header.
  return (
    <>
    <header
      className={cn(
        "sticky top-0 z-40 transition-all duration-300",
        scrolled ? "bg-white/90 shadow-[0_6px_24px_-12px_rgb(62_36_23/0.35)] backdrop-blur-md" : "bg-cream",
      )}
    >
      <div className="container-site relative flex h-16 items-center gap-4 md:h-[72px]">
        <Logo />

        {/* Menu desktop */}
        <nav className="ml-4 hidden h-full items-center lg:flex xl:ml-8 xl:gap-1" aria-label="Menu chính">
          {mainNav.map((item) =>
            "mega" in item ? (
              <div
                key={item.href}
                className="flex h-full items-center"
                onMouseEnter={() => setMegaOpen(true)}
                onMouseLeave={() => setMegaOpen(false)}
              >
                <Link
                  href={item.href}
                  className={cn(navLinkCls, isActive(item.href) && navActiveCls)}
                  aria-expanded={megaOpen}
                  onFocus={() => setMegaOpen(true)}
                >
                  {item.label}
                  <ChevronDown className={cn("size-4 transition-transform", megaOpen && "rotate-180")} />
                </Link>
                <MegaMenu open={megaOpen} />
              </div>
            ) : (
              <Link key={item.href} href={item.href} className={cn(navLinkCls, isActive(item.href) && navActiveCls)}>
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="ml-auto flex items-center gap-2 md:gap-3">
          <Link
            href="/tim-kiem"
            aria-label="Tìm kiếm"
            className="hidden size-10 items-center justify-center rounded-full text-ink hover:bg-beige lg:flex 2xl:hidden"
          >
            <Search className="size-5" />
          </Link>
          <form action="/tim-kiem" className="relative hidden 2xl:block" role="search">
            <input
              name="q"
              type="search"
              placeholder="Nhập từ khóa cần tìm..."
              className="h-10 w-56 rounded-full border border-line bg-white pr-10 pl-4 text-sm outline-none placeholder:text-body/60 focus:border-yellow focus:ring-2 focus:ring-yellow/40"
            />
            <button type="submit" aria-label="Tìm kiếm" className="absolute top-1/2 right-3 -translate-y-1/2 text-body">
              <Search className="size-4" />
            </button>
          </form>
          <a
            href={telHref(c.hotline)}
            className="hidden items-center gap-1.5 text-sm font-bold whitespace-nowrap text-brown hover:text-espresso xl:flex"
          >
            <Phone className="size-4" /> {formatPhone(c.hotline)}
          </a>
          <a
            href={zaloHref(c.zalo)}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden h-10 items-center gap-2 rounded-full bg-yellow px-4 text-sm font-bold whitespace-nowrap text-ink transition hover:bg-yellow-hover sm:flex"
          >
            <ZaloIcon className="size-5 text-zalo" /> Chat Zalo
          </a>
          <button
            type="button"
            className="flex size-10 items-center justify-center rounded-full text-ink hover:bg-beige lg:hidden"
            aria-label="Mở menu"
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="size-6" />
          </button>
        </div>
      </div>
    </header>
    <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} isActive={isActive} />
    </>
  );
}

const navLinkCls =
  "relative flex items-center gap-1 rounded-full px-3 py-2 text-[15px] whitespace-nowrap font-semibold text-ink transition-colors hover:text-brown after:absolute after:bottom-0.5 after:left-3 after:right-3 after:h-[3px] after:rounded-full after:bg-yellow after:scale-x-0 after:transition-transform hover:after:scale-x-100";
const navActiveCls = "text-brown after:scale-x-100";

function MegaMenu({ open }: { open: boolean }) {
  const groups = productMenu.filter((c) => c.children);
  const singles = productMenu.filter((c) => !c.children);
  return (
    <div
      className={cn(
        // Canh giữa theo khung header (không theo mục menu) để không tràn mép phải ở màn 1024–1240px
        "absolute top-full left-1/2 w-[min(800px,100%)] -translate-x-1/2 pt-2 transition-all duration-200",
        open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0",
      )}
    >
      <div className="grid grid-cols-4 gap-6 rounded-xl2 border border-line bg-white p-6 shadow-card-hover">
        {groups.map((g) => (
          <div key={g.href}>
            <Link href={g.href} className="mb-3 block text-sm font-extrabold text-brown uppercase hover:text-espresso">
              {g.label}
            </Link>
            <ul className="space-y-2">
              {g.children!.map((c) => (
                <li key={c.href}>
                  <Link href={c.href} className="group flex items-center gap-1 text-sm text-body hover:text-ink">
                    <ChevronRight className="size-3.5 text-yellow transition-transform group-hover:translate-x-0.5" />
                    {c.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <p className="mb-3 text-sm font-extrabold text-brown uppercase">Danh mục khác</p>
          <ul className="space-y-2">
            {singles.map((c) => (
              <li key={c.href}>
                <Link href={c.href} className="group flex items-center gap-1 text-sm text-body hover:text-ink">
                  <ChevronRight className="size-3.5 text-yellow transition-transform group-hover:translate-x-0.5" />
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <Link
          href="/san-pham"
          className="col-span-4 flex items-center justify-between rounded-xl bg-espresso px-5 py-3 text-sm font-semibold text-white hover:bg-ink"
        >
          Xem tất cả sản phẩm <ChevronRight className="size-4 text-yellow" />
        </Link>
      </div>
    </div>
  );
}

function MobileMenu({
  open,
  onClose,
  isActive,
}: {
  open: boolean;
  onClose: () => void;
  isActive: (href: string) => boolean;
}) {
  const c = useContact();
  const [expanded, setExpanded] = useState<string | null>("/san-pham");
  return (
    <div className={cn("fixed inset-0 z-50 lg:hidden", open ? "visible" : "invisible")} aria-hidden={!open}>
      <div
        className={cn("absolute inset-0 bg-ink/60 transition-opacity", open ? "opacity-100" : "opacity-0")}
        onClick={onClose}
      />
      <aside
        className={cn(
          "absolute top-0 right-0 flex h-full w-[86%] max-w-sm flex-col bg-espresso text-white transition-transform duration-300",
          open ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <Logo light />
          <button type="button" onClick={onClose} aria-label="Đóng menu" className="rounded-full p-2 hover:bg-white/10">
            <X className="size-6" />
          </button>
        </div>
        <form action="/tim-kiem" className="relative px-5 pt-4" role="search">
          <input
            name="q"
            type="search"
            placeholder="Nhập từ khóa cần tìm..."
            className="h-11 w-full rounded-full bg-white/10 pr-10 pl-4 text-sm text-white outline-none placeholder:text-white/50 focus:ring-2 focus:ring-yellow"
          />
          <Search className="absolute top-1/2 right-9 mt-2 size-4 -translate-y-1/2 text-white/60" />
        </form>
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {mainNav.map((item) =>
            "mega" in item ? (
              <div key={item.href}>
                <button
                  type="button"
                  className={cn(mobileLinkCls, "w-full justify-between", isActive(item.href) && "text-yellow")}
                  onClick={() => setExpanded(expanded === item.href ? null : item.href)}
                >
                  {item.label}
                  <ChevronDown className={cn("size-5 transition-transform", expanded === item.href && "rotate-180")} />
                </button>
                {expanded === item.href && (
                  <div className="mb-2 ml-3 border-l border-white/15 pl-3">
                    <Link href="/san-pham" className="block py-2 text-sm font-semibold text-yellow">
                      Tất cả sản phẩm
                    </Link>
                    {productMenu.map((c) => (
                      <div key={c.href}>
                        <Link href={c.href} className="block py-2 text-sm font-semibold text-white/90">
                          {c.label}
                        </Link>
                        {c.children?.map((s) => (
                          <Link key={s.href} href={s.href} className="block py-1.5 pl-3 text-sm text-white/60">
                            {s.label}
                          </Link>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <Link key={item.href} href={item.href} className={cn(mobileLinkCls, isActive(item.href) && "text-yellow")}>
                {item.label}
              </Link>
            ),
          )}
        </nav>
        <div className="space-y-2 border-t border-white/10 p-5">
          <a
            href={zaloHref(c.zalo)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 items-center justify-center gap-2 rounded-full bg-yellow font-bold text-ink"
          >
            <ZaloIcon className="size-5 text-zalo" /> Chat Zalo đặt hàng
          </a>
          <a
            href={telHref(c.hotline)}
            className="flex h-12 items-center justify-center gap-2 rounded-full border border-white/30 font-semibold"
          >
            <Phone className="size-4" /> {formatPhone(c.hotline)}
          </a>
        </div>
      </aside>
    </div>
  );
}

const mobileLinkCls = "flex items-center rounded-xl px-3 py-3 text-base font-semibold text-white hover:bg-white/5";

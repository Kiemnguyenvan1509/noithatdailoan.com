"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  ExternalLink,
  FileText,
  FolderTree,
  Hammer,
  House,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Newspaper,
  Package,
  PhoneCall,
  Settings,
  UserCog,
  X,
} from "lucide-react";
import { logout } from "@/app/admin/actions/auth";
import { cn } from "@/lib/cn";

const NAV = [
  { href: "/admin", label: "Tổng quan", icon: LayoutDashboard, exact: true },
  { href: "/admin/tu-van", label: "Đăng ký tư vấn", icon: PhoneCall },
  { href: "/admin/san-pham", label: "Sản phẩm", icon: Package },
  { href: "/admin/danh-muc", label: "Danh mục", icon: FolderTree },
  { href: "/admin/tin-tuc", label: "Tin tức", icon: Newspaper },
  { href: "/admin/trang", label: "Trang & chính sách", icon: FileText },
  { href: "/admin/danh-gia", label: "Đánh giá khách hàng", icon: MessageSquareQuote },
  { href: "/admin/cong-trinh", label: "Công trình thực tế", icon: Hammer },
  { href: "/admin/cai-dat", label: "Cài đặt chung", icon: Settings },
  { href: "/admin/tai-khoan", label: "Tài khoản", icon: UserCog },
];

export function AdminNav({ email, newLeads }: { email: string; newLeads: number }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // Đóng menu mobile khi chuyển trang
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  const nav = (
    <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto p-3">
      {NAV.map((item) => {
        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
              active ? "bg-yellow text-ink" : "text-white/80 hover:bg-white/10 hover:text-white",
            )}
          >
            <item.icon className="size-4.5 shrink-0" />
            <span className="flex-1">{item.label}</span>
            {item.href === "/admin/tu-van" && newLeads > 0 && (
              <span className={cn("rounded-full px-2 text-xs font-bold", active ? "bg-ink text-white" : "bg-yellow text-ink")}>
                {newLeads}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  const footer = (
    <div className="border-t border-white/10 p-3 text-sm">
      <a
        href="/"
        target="_blank"
        className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-semibold text-white/80 hover:bg-white/10 hover:text-white"
      >
        <ExternalLink className="size-4.5" /> Xem website
      </a>
      <p className="truncate px-3 pt-2 text-xs text-white/50">{email}</p>
      <form action={logout}>
        <button
          type="submit"
          className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 font-semibold text-white/80 hover:bg-white/10 hover:text-white"
        >
          <LogOut className="size-4.5" /> Đăng xuất
        </button>
      </form>
    </div>
  );

  const brand = (
    <Link href="/admin" className="flex items-center gap-2.5 px-5 py-5">
      <span className="flex size-9 items-center justify-center rounded-xl bg-yellow text-ink">
        <House className="size-5" strokeWidth={2.4} />
      </span>
      <span className="leading-none">
        <span className="block font-extrabold text-white">HUY HOA</span>
        <span className="mt-1 block text-[11px] text-yellow">Trang quản trị</span>
      </span>
    </Link>
  );

  return (
    <>
      {/* Thanh trên cùng (mobile) */}
      <div className="sticky top-0 z-30 flex items-center justify-between bg-espresso px-4 py-3 lg:hidden">
        <Link href="/admin" className="font-extrabold text-white">
          HUY HOA <span className="text-xs font-semibold text-yellow">Quản trị</span>
        </Link>
        <button type="button" onClick={() => setOpen(true)} aria-label="Mở menu" className="rounded-lg p-1.5 text-white">
          <Menu className="size-6" />
        </button>
      </div>

      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col bg-espresso lg:flex">
        {brand}
        {nav}
        {footer}
      </aside>

      {/* Ngăn kéo mobile */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink/60" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-espresso">
            <div className="flex items-center justify-between pr-3">
              {brand}
              <button type="button" onClick={() => setOpen(false)} aria-label="Đóng" className="p-2 text-white">
                <X className="size-6" />
              </button>
            </div>
            {nav}
            {footer}
          </aside>
        </div>
      )}
    </>
  );
}

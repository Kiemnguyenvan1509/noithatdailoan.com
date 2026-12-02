"use client";

import { Phone } from "lucide-react";
import { telHref, zaloHref } from "@/lib/contact";
import { ZaloIcon } from "@/components/ui/icons";
import { useContact } from "./ContactContext";

/** Nút Zalo + gọi điện trên thẻ sản phẩm (đọc số từ cài đặt). */
export function CardContactButtons() {
  const c = useContact();
  return (
    <div className="mt-auto flex items-center gap-2 pt-4">
      <a
        href={zaloHref(c.zalo)}
        target="_blank"
        rel="noopener noreferrer"
        className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-yellow text-sm font-bold whitespace-nowrap text-ink transition hover:bg-yellow-hover"
      >
        <ZaloIcon className="size-5 shrink-0 text-zalo" />
        {/* Thẻ hẹp (2 cột trên điện thoại): rút gọn chữ để không xuống dòng */}
        <span className="sm:hidden">Zalo</span>
        <span className="hidden sm:inline">Liên hệ Zalo</span>
      </a>
      <a
        href={telHref(c.hotline)}
        aria-label="Gọi điện"
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ink text-white transition hover:bg-espresso"
      >
        <Phone className="size-4" />
      </a>
    </div>
  );
}

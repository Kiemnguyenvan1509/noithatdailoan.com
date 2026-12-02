"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { zaloHref } from "@/lib/contact";
import { useContact } from "./ContactContext";
import { ZaloIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

/**
 * Link zalo.me không cho điền sẵn tin nhắn, nên khi bấm:
 * 1) copy "tên + link sản phẩm" vào clipboard, 2) mở Zalo, 3) nhắc khách dán vào ô chat.
 */
export function ZaloOrderButton({
  productName,
  productPath,
  className,
  label = "Đặt hàng qua Zalo",
}: {
  productName: string;
  productPath: string;
  className?: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);
  const contact = useContact();

  function onClick() {
    const url = `${window.location.origin}${productPath}`;
    const text = `Chào Huy Hoa, tôi muốn hỏi giá sản phẩm: ${productName}\n${url}`;
    navigator.clipboard?.writeText(text).then(
      () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 6000);
      },
      () => {},
    );
    // Không chặn điều hướng: thẻ <a> tự mở Zalo trong cùng cú bấm (tránh bị chặn popup).
  }

  return (
    <div className="relative">
      <a
        href={zaloHref(contact.zalo)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}
        className={cn(
          "flex h-13 w-full items-center justify-center gap-2 rounded-full bg-yellow text-base font-bold text-ink shadow-[0_6px_18px_-6px_rgb(255_196_61/0.7)] transition hover:bg-yellow-hover",
          className,
        )}
      >
        <ZaloIcon className="size-6 text-zalo" /> {label}
      </a>
      <p
        role="status"
        className={cn(
          "mt-2 flex items-center justify-center gap-1.5 text-center text-xs transition",
          copied ? "font-semibold text-brown" : "text-body",
        )}
      >
        {copied ? (
          <>
            <CheckCircle2 className="size-4 text-brown" /> Đã copy tên sản phẩm – dán vào ô chat Zalo để gửi
          </>
        ) : (
          "Gửi mẫu & kích thước qua Zalo, Huy Hoa sẽ báo giá cho bạn"
        )}
      </p>
    </div>
  );
}

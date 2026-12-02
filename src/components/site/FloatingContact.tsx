import { getContact } from "@/lib/settings";
import { formatPhone, telHref, zaloHref } from "@/lib/contact";
import Link from "next/link";
import { MapPin, MessageSquareText, Phone } from "lucide-react";
import { MessengerIcon, ZaloIcon } from "@/components/ui/icons";

/** Desktop: cụm nút nổi góc phải. Mobile: thanh liên hệ dính đáy màn hình. */
export async function FloatingContact() {
  const c = await getContact();
  return (
    <>
      <div className="fixed right-5 bottom-6 z-30 hidden flex-col items-end gap-3 lg:flex">
        <a
          href={c.mapUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chỉ đường"
          className="flex size-12 items-center justify-center rounded-full bg-brown text-white shadow-card-hover transition hover:scale-105"
        >
          <MapPin className="size-5" />
        </a>
        <a
          href={c.facebook}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat Messenger"
          className="flex size-12 items-center justify-center rounded-full bg-[#0084ff] text-white shadow-card-hover transition hover:scale-105"
        >
          <MessengerIcon className="size-6" />
        </a>
        <a
          href={telHref(c.hotline)}
          aria-label={`Gọi ${formatPhone(c.hotline)}`}
          className="flex size-12 animate-pulse-ring items-center justify-center rounded-full bg-yellow text-ink shadow-card-hover transition hover:scale-105"
        >
          <Phone className="size-5" />
        </a>
        <a
          href={zaloHref(c.zalo)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-14 items-center gap-2 rounded-full bg-zalo pr-5 pl-2 font-bold text-white shadow-card-hover transition hover:scale-105"
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-white">
            <ZaloIcon className="size-7 text-zalo" />
          </span>
          Chat Zalo đặt hàng
        </a>
      </div>

      <nav
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-white/10 bg-ink pb-[env(safe-area-inset-bottom)] text-[11px] font-semibold text-white lg:hidden"
        aria-label="Liên hệ nhanh"
      >
        <a href={telHref(c.hotline)} className="flex flex-col items-center gap-1 py-2.5">
          <Phone className="size-5 text-yellow" /> Gọi điện
        </a>
        <a href={zaloHref(c.zalo)} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-1 py-1.5">
          <span className="-mt-5 flex size-12 items-center justify-center rounded-full border-4 border-ink bg-yellow">
            <ZaloIcon className="size-7 text-zalo" />
          </span>
          Chat Zalo
        </a>
        <a href={c.mapUrl} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-1 py-2.5">
          <MapPin className="size-5 text-yellow" /> Chỉ đường
        </a>
        <Link href="/#tu-van" className="flex flex-col items-center gap-1 py-2.5">
          <MessageSquareText className="size-5 text-yellow" /> Tư vấn
        </Link>
      </nav>
    </>
  );
}

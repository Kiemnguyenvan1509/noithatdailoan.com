"use client";

import { useState } from "react";
import { Check, Link2 } from "lucide-react";
import { FacebookIcon } from "@/components/ui/icons";

export function ShareButtons({ path, title }: { path: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const url = () => `${window.location.origin}${path}`;

  return (
    <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-line pt-6 text-sm">
      <span className="mr-1 font-semibold text-ink">Chia sẻ:</span>
      <button
        type="button"
        onClick={() =>
          window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url())}`, "_blank", "noopener,width=640,height=520")
        }
        className="flex items-center gap-1.5 rounded-full bg-[#1460c8] px-4 py-2 font-semibold text-white hover:brightness-110"
        aria-label={`Chia sẻ "${title}" lên Facebook`}
      >
        <FacebookIcon className="size-4" /> Facebook
      </button>
      <button
        type="button"
        onClick={() =>
          navigator.clipboard?.writeText(url()).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
          })
        }
        className="flex items-center gap-1.5 rounded-full bg-beige px-4 py-2 font-semibold text-ink hover:bg-yellow-soft"
      >
        {copied ? <Check className="size-4 text-brown" /> : <Link2 className="size-4" />}
        {copied ? "Đã sao chép" : "Sao chép link"}
      </button>
    </div>
  );
}

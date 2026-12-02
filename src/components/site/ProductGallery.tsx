"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { SmartImage } from "@/components/ui/SmartImage";
import { cn } from "@/lib/cn";

type Img = { url: string; alt?: string | null };

/** Ảnh lớn + dải ảnh nhỏ + xem toàn màn hình (phím ← → Esc, vuốt trên điện thoại). */
export function ProductGallery({ images, name }: { images: Img[]; name: string }) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [touchX, setTouchX] = useState<number | null>(null);
  const count = images.length;

  const go = useCallback((d: number) => setIndex((i) => (i + d + count) % count), [count]);

  useEffect(() => {
    if (!zoom) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoom(false);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [zoom, go]);

  if (count === 0) {
    return (
      <div className="relative aspect-square overflow-hidden rounded-xl2 bg-beige">
        <SmartImage src={null} alt={name} />
      </div>
    );
  }

  const current = images[index];
  const swipe = {
    onTouchStart: (e: React.TouchEvent) => setTouchX(e.touches[0].clientX),
    onTouchEnd: (e: React.TouchEvent) => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      setTouchX(null);
    },
  };

  // min-w-0: tránh dải ảnh nhỏ (overflow-x) kéo giãn cột grid trên điện thoại
  return (
    <div className="min-w-0">
      <div className="group relative aspect-square overflow-hidden rounded-xl2 bg-beige shadow-card" {...swipe}>
        <Image
          key={current.url}
          src={current.url}
          alt={current.alt ?? name}
          fill
          loading={index === 0 ? "eager" : undefined}
          fetchPriority={index === 0 ? "high" : undefined}
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
        />
        <button
          type="button"
          onClick={() => setZoom(true)}
          className="absolute right-3 bottom-3 flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1.5 text-xs font-semibold text-ink backdrop-blur hover:bg-white"
        >
          <Expand className="size-3.5" /> Phóng to
        </button>
        {count > 1 && (
          <>
            <NavBtn side="left" onClick={() => go(-1)} />
            <NavBtn side="right" onClick={() => go(1)} />
            <span className="absolute top-3 right-3 rounded-full bg-ink/70 px-2.5 py-1 text-xs font-semibold text-white">
              {index + 1}/{count}
            </span>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={img.url}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Ảnh ${i + 1}`}
              className={cn(
                "relative size-18 shrink-0 overflow-hidden rounded-xl border-2 transition md:size-20",
                i === index ? "border-yellow" : "border-transparent opacity-70 hover:opacity-100",
              )}
            >
              <Image src={img.url} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}

      {zoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/95" role="dialog" aria-modal="true" {...swipe}>
          <button
            type="button"
            onClick={() => setZoom(false)}
            aria-label="Đóng"
            className="absolute top-4 right-4 z-10 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
          >
            <X className="size-6" />
          </button>
          <div className="relative h-[85vh] w-[94vw]">
            <Image src={current.url} alt={current.alt ?? name} fill sizes="94vw" className="object-contain" />
          </div>
          {count > 1 && (
            <>
              <NavBtn side="left" onClick={() => go(-1)} dark />
              <NavBtn side="right" onClick={() => go(1)} dark />
              <span className="absolute bottom-5 left-1/2 -translate-x-1/2 text-sm text-white/80">
                {index + 1} / {count}
              </span>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function NavBtn({ side, onClick, dark }: { side: "left" | "right"; onClick: () => void; dark?: boolean }) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={side === "left" ? "Ảnh trước" : "Ảnh sau"}
      className={cn(
        "absolute top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full transition",
        side === "left" ? "left-3" : "right-3",
        dark ? "bg-white/10 text-white hover:bg-white/25" : "bg-white/85 text-ink opacity-0 shadow group-hover:opacity-100 hover:bg-white max-md:opacity-100",
      )}
    >
      <Icon className="size-5" />
    </button>
  );
}

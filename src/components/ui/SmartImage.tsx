import Image from "next/image";
import { Armchair } from "lucide-react";
import { cn } from "@/lib/cn";

type Props = {
  src?: string | null;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

/**
 * Ảnh phủ kín khung cha (cha cần `relative` + kích thước/aspect).
 * Chưa có ảnh thì hiện khung màu be có icon, không bao giờ hiện ảnh vỡ.
 */
export function SmartImage({ src, alt, className, sizes = "(max-width: 768px) 50vw, 25vw", priority }: Props) {
  if (!src) {
    return (
      <div
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        className={cn(
          "absolute inset-0 flex items-center justify-center bg-gradient-to-br from-beige to-yellow-soft/60 text-brown/40",
          className,
        )}
      >
        <Armchair className="size-1/4 max-h-16 max-w-16" strokeWidth={1.4} />
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      // Ảnh lớn đầu trang (LCP): tải ngay, ưu tiên cao (Next 16 thay "priority" bằng loading/fetchPriority)
      loading={priority ? "eager" : undefined}
      fetchPriority={priority ? "high" : undefined}
      className={cn("object-cover", className)}
    />
  );
}

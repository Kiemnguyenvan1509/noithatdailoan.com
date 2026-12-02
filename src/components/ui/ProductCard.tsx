import Link from "next/link";
import { Phone } from "lucide-react";
import { telUrl, zaloUrl } from "@/config/site";
import { ZaloIcon } from "./icons";
import { SmartImage } from "./SmartImage";

export type ProductCardData = {
  name: string;
  slug: string;
  image?: string | null;
  sizes?: string[]; // ["Ngang 80cm", "Cao 1m8"]
  isPromo?: boolean;
  isNew?: boolean;
};

export function ProductCard({ product }: { product: ProductCardData }) {
  const href = `/${product.slug}`;
  return (
    <article className="group flex flex-col overflow-hidden rounded-card bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover">
      <Link href={href} className="relative block aspect-[4/3] overflow-hidden bg-beige">
        <SmartImage
          src={product.image}
          alt={product.name}
          className="transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 flex gap-1.5">
          {product.isPromo && (
            <span className="rounded-full bg-yellow px-2.5 py-1 text-[11px] font-bold text-ink">Ưu đãi</span>
          )}
          {product.isNew && (
            <span className="rounded-full bg-ink px-2.5 py-1 text-[11px] font-bold text-white">Mới</span>
          )}
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 text-[15px] leading-snug font-bold">
          <Link href={href} className="hover:text-brown">
            {product.name}
          </Link>
        </h3>
        {product.sizes && product.sizes.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {product.sizes.map((s) => (
              <span key={s} className="rounded-md bg-beige px-2 py-0.5 text-[11px] font-medium text-body">
                {s}
              </span>
            ))}
          </div>
        )}
        <p className="mt-2 text-[15px] font-extrabold text-brown">Liên hệ</p>
        <div className="mt-auto flex items-center gap-2 pt-4">
          <a
            href={zaloUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-yellow text-sm font-bold text-ink transition hover:bg-yellow-hover"
          >
            <ZaloIcon className="size-5 text-zalo" /> Liên hệ Zalo
          </a>
          <a
            href={telUrl()}
            aria-label="Gọi điện"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ink text-white transition hover:bg-espresso"
          >
            <Phone className="size-4" />
          </a>
        </div>
      </div>
    </article>
  );
}

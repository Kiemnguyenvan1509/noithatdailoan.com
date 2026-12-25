import Link from "next/link";
import { CardContactButtons } from "@/components/site/CardContactButtons";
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
    <article className="group flex flex-col overflow-hidden rounded-card bg-white p-2 shadow-card ring-1 ring-line/60 transition-all duration-300 ease-out-soft hover:-translate-y-1 hover:shadow-card-hover hover:ring-yellow/70">
      <Link href={href} className="relative block aspect-[4/3] overflow-hidden rounded-[0.9rem] bg-beige">
        <SmartImage
          src={product.image}
          alt={product.name}
          className="transition-transform duration-700 ease-out-soft group-hover:scale-[1.06]"
        />
        <div className="absolute top-2.5 left-2.5 flex gap-1.5">
          {product.isPromo && (
            <span className="rounded-full bg-yellow px-2.5 py-1 text-[11px] font-bold text-ink shadow-sm">Ưu đãi</span>
          )}
          {product.isNew && (
            <span className="rounded-full bg-ink/85 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">Mới</span>
          )}
        </div>
      </Link>
      <div className="flex flex-1 flex-col px-2 pt-3 pb-2">
        <h3 className="line-clamp-2 text-[15px] leading-snug font-bold">
          <Link href={href} className="transition-colors hover:text-brown">
            {product.name}
          </Link>
        </h3>
        {product.sizes && product.sizes.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {product.sizes.map((s) => (
              <span key={s} className="rounded-full border border-line bg-cream px-2 py-0.5 text-[11px] font-medium text-body">
                {s}
              </span>
            ))}
          </div>
        )}
        <p className="mt-2.5 flex items-baseline gap-1.5 text-sm">
          <span className="text-body/70">Giá:</span>
          <span className="text-[15px] font-extrabold text-brown">Liên hệ</span>
        </p>
        <CardContactButtons />
      </div>
    </article>
  );
}

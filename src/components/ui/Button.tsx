import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "dark" | "outline" | "outline-light" | "brown" | "zalo" | "ghost";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-yellow text-ink hover:bg-yellow-hover shadow-[0_6px_18px_-6px_rgb(255_196_61/0.7)]",
  dark: "bg-ink text-white hover:bg-espresso",
  outline: "border border-brown text-brown hover:bg-brown hover:text-white",
  "outline-light": "border border-white/70 text-white hover:bg-white hover:text-ink",
  brown: "bg-brown text-white hover:bg-espresso",
  zalo: "bg-zalo text-white hover:brightness-110",
  ghost: "text-brown hover:text-espresso",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-sm gap-1.5",
  md: "h-11 px-6 text-[15px] gap-2",
  lg: "h-13 px-8 text-base gap-2.5",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(
    "inline-flex items-center justify-center rounded-full font-semibold whitespace-nowrap transition-all duration-200 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow disabled:opacity-60 disabled:pointer-events-none",
    variants[variant],
    sizes[size],
    className,
  );
}

type Common = { variant?: Variant; size?: Size; className?: string; children: ReactNode };

export function Button({ variant, size, className, ...props }: Common & ComponentProps<"button">) {
  return <button className={buttonClass(variant, size, className)} {...props} />;
}

export function ButtonLink({
  variant,
  size,
  className,
  href,
  external,
  ...props
}: Common & { href: string; external?: boolean } & Omit<ComponentProps<"a">, "href">) {
  const cls = buttonClass(variant, size, className);
  if (external || href.startsWith("http") || href.startsWith("tel:")) {
    const target = href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {};
    return <a href={href} className={cls} {...target} {...props} />;
  }
  return <Link href={href} className={cls} {...props} />;
}

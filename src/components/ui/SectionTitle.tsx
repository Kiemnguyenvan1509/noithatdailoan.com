import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Props = {
  label?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  align?: "center" | "left";
  dark?: boolean;
  action?: ReactNode;
  className?: string;
};

/** Nhãn vàng viết hoa + tiêu đề đậm + gạch vàng – dùng cho mọi section. */
export function SectionTitle({ label, title, subtitle, align = "center", dark, action, className }: Props) {
  const center = align === "center";
  return (
    <div
      className={cn(
        "mb-8 md:mb-10",
        action && !center && "flex flex-wrap items-end justify-between gap-4",
        className,
      )}
    >
      <div className={cn(center && "text-center")}>
        {label && (
          <p
            className={cn(
              "mb-2 text-xs font-bold tracking-[0.18em] uppercase",
              dark ? "text-yellow" : "text-brown",
            )}
          >
            {label}
          </p>
        )}
        <h2 className={cn("text-2xl leading-tight md:text-4xl", dark && "text-white")}>{title}</h2>
        <span className={cn("mt-3 block h-1 w-14 rounded-full bg-yellow", center && "mx-auto")} />
        {subtitle && (
          <p className={cn("mt-4 max-w-2xl text-[15px]", center && "mx-auto", dark ? "text-beige/80" : "text-body")}>
            {subtitle}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

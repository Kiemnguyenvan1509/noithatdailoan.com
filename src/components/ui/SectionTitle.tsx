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

/** Nhãn nhỏ (chấm vàng) + tiêu đề lớn + mô tả – dùng cho mọi section. */
export function SectionTitle({ label, title, subtitle, align = "center", dark, action, className }: Props) {
  const center = align === "center";
  return (
    <div
      className={cn(
        "mb-8 md:mb-12",
        action && !center && "flex flex-wrap items-end justify-between gap-4",
        className,
      )}
    >
      <div className={cn(center && "text-center")}>
        {label && <p className={cn("eyebrow mb-3", dark ? "text-yellow" : "text-brown")}>{label}</p>}
        <h2
          className={cn(
            "text-[1.75rem] leading-[1.15] md:text-[2.5rem]",
            center && "mx-auto max-w-3xl",
            dark && "text-white",
          )}
        >
          {title}
        </h2>
        {subtitle && (
          <p className={cn("mt-4 max-w-2xl text-[15px] md:text-base", center && "mx-auto", dark ? "text-beige/75" : "text-body")}>
            {subtitle}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

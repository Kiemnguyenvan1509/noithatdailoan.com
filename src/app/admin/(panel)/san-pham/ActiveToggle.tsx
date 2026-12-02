"use client";

import { useOptimistic, useTransition } from "react";
import { toggleProductActive } from "@/app/admin/actions/products";
import { cn } from "@/lib/cn";

/** Công tắc Hiện/Ẩn sản phẩm ngay trong danh sách. */
export function ActiveToggle({ id, isActive }: { id: number; isActive: boolean }) {
  const [optimistic, setOptimistic] = useOptimistic(isActive);
  const [, start] = useTransition();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={optimistic}
      title={optimistic ? "Đang hiện – bấm để ẩn" : "Đang ẩn – bấm để hiện"}
      onClick={() =>
        start(async () => {
          setOptimistic(!optimistic);
          await toggleProductActive(id, !optimistic);
        })
      }
      className={cn("flex items-center gap-2 text-xs font-semibold", optimistic ? "text-emerald-700" : "text-body")}
    >
      <span className={cn("relative h-6 w-11 rounded-full transition", optimistic ? "bg-emerald-500" : "bg-line")}>
        <span className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow transition-all", optimistic ? "left-5.5" : "left-0.5")} />
      </span>
      <span className="hidden w-8 sm:inline">{optimistic ? "Hiện" : "Ẩn"}</span>
    </button>
  );
}

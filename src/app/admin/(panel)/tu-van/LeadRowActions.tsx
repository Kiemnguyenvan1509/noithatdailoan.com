"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteLead, setLeadStatus } from "@/app/admin/actions/leads";
import { cn } from "@/lib/cn";

const OPTIONS = [
  { value: "NEW", label: "Chưa gọi", cls: "bg-yellow-soft text-espresso" },
  { value: "CALLED", label: "Đã gọi", cls: "bg-sky-100 text-sky-800" },
  { value: "DONE", label: "Đã chốt", cls: "bg-emerald-100 text-emerald-800" },
] as const;

export function LeadRowActions({ id, status }: { id: number; status: "NEW" | "CALLED" | "DONE" }) {
  const [pending, start] = useTransition();
  const current = OPTIONS.find((o) => o.value === status)!;
  return (
    <div className={cn("flex items-center gap-2", pending && "opacity-60")}>
      <select
        aria-label="Trạng thái"
        value={status}
        disabled={pending}
        onChange={(e) => start(() => setLeadStatus(id, e.target.value as typeof status))}
        className={cn("h-10 rounded-full border-0 px-4 text-sm font-semibold outline-none", current.cls)}
      >
        {OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <button
        type="button"
        aria-label="Xoá"
        disabled={pending}
        onClick={() => {
          if (window.confirm("Xoá đăng ký này? Không thể khôi phục.")) start(() => deleteLead(id));
        }}
        className="flex size-10 items-center justify-center rounded-full text-red-600 hover:bg-red-50"
      >
        <Trash2 className="size-4" />
      </button>
    </div>
  );
}

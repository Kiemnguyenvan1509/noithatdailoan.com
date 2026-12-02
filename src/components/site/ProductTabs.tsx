"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";

const TABS = ["Thông tin sản phẩm", "Thông số kỹ thuật", "Bảo hành & vận chuyển"] as const;

export function ProductTabs({ description, specs }: { description: string; specs: [string, string][] }) {
  const [tab, setTab] = useState(0);
  return (
    <div className="rounded-xl2 bg-white p-5 shadow-card md:p-8">
      <div role="tablist" className="no-scrollbar -mx-1 mb-6 flex gap-1 overflow-x-auto border-b border-line">
        {TABS.map((t, i) => (
          <button
            key={t}
            role="tab"
            type="button"
            aria-selected={tab === i}
            onClick={() => setTab(i)}
            className={cn(
              "relative shrink-0 px-4 py-3 text-sm font-bold whitespace-nowrap transition",
              tab === i ? "text-ink" : "text-body hover:text-ink",
              "after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:rounded-full after:bg-yellow after:transition-transform",
              tab === i ? "after:scale-x-100" : "after:scale-x-0",
            )}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Nội dung mô tả do admin nhập – sẽ được làm sạch (sanitize) khi lưu ở trang quản trị */}
      {tab === 0 && <div className="prose-content max-w-3xl" dangerouslySetInnerHTML={{ __html: description }} />}

      {tab === 1 && (
        <table className="w-full max-w-2xl text-sm">
          <tbody>
            {specs.map(([k, v]) => (
              <tr key={k} className="border-b border-line last:border-0">
                <th className="w-40 py-3 pr-4 text-left font-semibold text-ink">{k}</th>
                <td className="py-3">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {tab === 2 && (
        <div className="prose-content max-w-3xl">
          <ul>
            <li>Bảo hành lỗi kỹ thuật do nhà sản xuất; mỗi sản phẩm có phiếu và tem bảo hành.</li>
            <li>Giao hàng 8:00 – 20:00 hằng ngày trong tỉnh BR-VT.</li>
            <li>
              <strong>Miễn phí 100%</strong> vận chuyển & lắp đặt tại TP. Bà Rịa.
            </li>
          </ul>
          <p>
            Xem chi tiết: <Link href="/chinh-sach-bao-hanh">Chính sách bảo hành</Link> ·{" "}
            <Link href="/van-chuyen">Chính sách vận chuyển</Link>
          </p>
        </div>
      )}
    </div>
  );
}

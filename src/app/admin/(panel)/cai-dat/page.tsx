import { requireAdmin } from "@/lib/auth/dal";
import { db } from "@/lib/db";
import { DEFAULT_CONTACT, type Contact } from "@/lib/contact";
import { DEFAULT_STATS, type Stat } from "@/lib/settings";
import { PageHeader } from "@/components/admin/ui";
import { ContactForm, HeroForm, StatsForm } from "./SettingsForms";

// Trang admin luôn đọc phiên đăng nhập theo từng request → cho phép chờ server (xem app/admin/layout.tsx)
export const instant = false;

export const metadata = { title: "Cài đặt chung" };

export default async function SettingsPage() {
  await requireAdmin();
  const rows = await db.setting.findMany({ where: { key: { in: ["contact", "stats", "heroImage"] } } });
  const get = (k: string) => rows.find((r) => r.key === k)?.value;
  const contact = { ...DEFAULT_CONTACT, ...((get("contact") as Partial<Contact>) ?? {}) };
  const stats = (Array.isArray(get("stats")) ? (get("stats") as Stat[]) : DEFAULT_STATS).slice(0, 4);
  const hero = typeof get("heroImage") === "string" ? (get("heroImage") as string) : null;

  return (
    <>
      <PageHeader title="Cài đặt chung" description="Thay đổi ở đây áp dụng ngay cho toàn bộ website (header, footer, nút gọi, Zalo…)." />
      <div className="space-y-6">
        <ContactForm contact={contact} />
        <div className="grid gap-6 lg:grid-cols-2">
          <HeroForm current={hero} />
          <StatsForm stats={stats} />
        </div>
      </div>
    </>
  );
}

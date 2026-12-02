import { requireAdmin } from "@/lib/auth/dal";
import { PageHeader } from "@/components/admin/ui";
import { AccountForms } from "./AccountForms";

// Trang admin luôn đọc phiên đăng nhập theo từng request → cho phép chờ server (xem app/admin/layout.tsx)
export const instant = false;

export const metadata = { title: "Tài khoản" };

export default async function AccountPage() {
  const user = await requireAdmin();
  return (
    <>
      <PageHeader title="Tài khoản" description={`Đăng nhập bằng ${user.email}`} />
      <AccountForms name={user.name ?? ""} />
    </>
  );
}

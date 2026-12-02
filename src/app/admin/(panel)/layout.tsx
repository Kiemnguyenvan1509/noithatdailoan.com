import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { requireAdmin } from "@/lib/auth/dal";
import { db } from "@/lib/db";
import { AdminNav } from "@/components/admin/AdminNav";

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center">
          <Loader2 className="size-8 animate-spin text-brown" />
        </div>
      }
    >
      <Shell>{children}</Shell>
    </Suspense>
  );
}

async function Shell({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const newLeads = await db.lead.count({ where: { status: "NEW" } });
  return (
    <>
      <AdminNav email={user.email} newLeads={newLeads} />
      <div className="lg:pl-64">
        <main className="mx-auto max-w-6xl p-4 md:p-8">{children}</main>
      </div>
    </>
  );
}

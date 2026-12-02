"use server";

import { refresh } from "next/cache";
import { requireAdmin } from "@/lib/auth/dal";
import { db } from "@/lib/db";

const STATUSES = ["NEW", "CALLED", "DONE"] as const;
type Status = (typeof STATUSES)[number];

export async function setLeadStatus(id: number, status: Status) {
  await requireAdmin();
  if (!STATUSES.includes(status)) return;
  await db.lead.update({ where: { id }, data: { status } });
  refresh();
}

export async function deleteLead(id: number) {
  await requireAdmin();
  await db.lead.delete({ where: { id } }).catch(() => {});
  refresh();
}

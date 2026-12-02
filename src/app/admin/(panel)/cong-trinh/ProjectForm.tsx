"use client";

import { useActionState } from "react";
import { saveProject } from "@/app/admin/actions/settings";
import { FormMessage, SubmitButton, type ActionResult } from "@/components/admin/client";
import { Field, inputCls } from "@/components/admin/ui";

type Item = { id: number; title: string; location: string | null; image: string; order: number };

export function ProjectForm({ item: p }: { item?: Item }) {
  const [state, action] = useActionState<ActionResult, FormData>(saveProject, null);
  const fe = state?.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-4">
      {p && <input type="hidden" name="id" value={p.id} />}
      <Field label="Tên công trình *" error={fe.title} hint="VD: Tủ bếp chữ L – nhà anh Minh">
        <input name="title" defaultValue={p?.title} className={inputCls} />
      </Field>
      <Field label="Khu vực" hint="VD: P. Phước Nguyên">
        <input name="location" defaultValue={p?.location ?? ""} className={inputCls} />
      </Field>
      <Field label={p ? "Đổi ảnh" : "Ảnh *"} error={fe.image}>
        <input type="file" name="image" accept="image/*" className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-beige file:px-4 file:py-2 file:font-semibold" />
      </Field>
      <Field label="Thứ tự">
        <input name="order" type="number" defaultValue={p?.order ?? 0} className={inputCls} />
      </Field>
      <FormMessage state={state} />
      <SubmitButton className="w-full" pendingText="Đang tải lên...">
        {p ? "Lưu" : "Thêm công trình"}
      </SubmitButton>
    </form>
  );
}

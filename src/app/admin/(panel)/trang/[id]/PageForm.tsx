"use client";

import { useActionState } from "react";
import { savePage } from "@/app/admin/actions/pages";
import { FormMessage, SubmitButton, type ActionResult } from "@/components/admin/client";
import { Card, Field, inputCls } from "@/components/admin/ui";
import { RichEditor } from "@/components/admin/RichEditor";

type PageData = { id: number; slug: string; title: string; content: string; seoTitle: string | null; seoDesc: string | null };

export function PageForm({ page: p }: { page: PageData }) {
  const [state, action] = useActionState<ActionResult, FormData>(savePage, null);
  const fe = state?.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="id" value={p.id} />
      <Card>
        <Field label="Tiêu đề trang *" error={fe.title} hint={`Đường dẫn cố định: /${p.slug}`}>
          <input name="title" defaultValue={p.title} required className={`${inputCls} text-base font-semibold`} />
        </Field>
      </Card>
      <Card title="Nội dung *">
        {fe.content && <p className="mb-2 text-xs font-medium text-red-600">{fe.content}</p>}
        <RichEditor name="content" defaultValue={p.content} minHeight={420} />
      </Card>
      <Card title="SEO (không bắt buộc)">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Tiêu đề trên Google">
            <input name="seoTitle" defaultValue={p.seoTitle ?? ""} maxLength={200} className={inputCls} />
          </Field>
          <Field label="Mô tả trên Google">
            <input name="seoDesc" defaultValue={p.seoDesc ?? ""} maxLength={400} className={inputCls} />
          </Field>
        </div>
      </Card>
      <div className="sticky bottom-4 flex items-center justify-end gap-3 rounded-2xl border border-line bg-white/95 p-3 backdrop-blur">
        <FormMessage state={state} />
        <SubmitButton>Lưu trang</SubmitButton>
      </div>
    </form>
  );
}

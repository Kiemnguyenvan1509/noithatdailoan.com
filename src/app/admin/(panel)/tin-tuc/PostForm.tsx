"use client";

import Image from "next/image";
import { useActionState } from "react";
import { savePost } from "@/app/admin/actions/posts";
import { FormMessage, SlugInput, SubmitButton, type ActionResult } from "@/components/admin/client";
import { Card, Field, inputCls } from "@/components/admin/ui";
import { RichEditor } from "@/components/admin/RichEditor";

export type PostFormData = {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  thumbnail: string | null;
  isPublished: boolean;
  publishedAt: Date;
  seoTitle: string | null;
  seoDesc: string | null;
};

// Luôn hiển thị theo giờ Việt Nam (UTC+7) – giống nhau trên server và trình duyệt, không lệch múi giờ
const toLocalInput = (d: Date) => new Date(new Date(d).getTime() + 7 * 3600_000).toISOString().slice(0, 16);

export function PostForm({ post: p }: { post?: PostFormData }) {
  const [state, action] = useActionState<ActionResult, FormData>(savePost, null);
  const fe = state?.fieldErrors ?? {};

  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[1fr_320px]">
      {p && <input type="hidden" name="id" value={p.id} />}
      <div className="min-w-0 space-y-6">
        <Card>
          <div className="space-y-4">
            <Field label="Tiêu đề *" error={fe.title}>
              <input name="title" defaultValue={p?.title} required className={`${inputCls} text-base font-semibold`} />
            </Field>
            <Field label="Đường dẫn" error={fe.slug} hint={p ? "Đổi đường dẫn sẽ làm link cũ không mở được." : "Tự tạo từ tiêu đề."}>
              <SlugInput sourceName="title" defaultValue={p?.slug} className={inputCls} />
            </Field>
          </div>
        </Card>
        <Card title="Nội dung *">
          {fe.content && <p className="mb-2 text-xs font-medium text-red-600">{fe.content}</p>}
          <RichEditor name="content" defaultValue={p?.content} minHeight={420} />
        </Card>
        <Card title="Tóm tắt & SEO">
          <div className="space-y-4">
            <Field label="Tóm tắt" hint="Hiện ở danh sách tin tức. Để trống sẽ tự lấy từ đoạn đầu.">
              <textarea name="excerpt" defaultValue={p?.excerpt ?? ""} rows={3} maxLength={500} className={`${inputCls} h-auto py-2`} />
            </Field>
            <Field label="Tiêu đề trên Google" hint="Để trống sẽ dùng tiêu đề bài.">
              <input name="seoTitle" defaultValue={p?.seoTitle ?? ""} maxLength={200} className={inputCls} />
            </Field>
            <Field label="Mô tả trên Google">
              <textarea name="seoDesc" defaultValue={p?.seoDesc ?? ""} rows={2} maxLength={400} className={`${inputCls} h-auto py-2`} />
            </Field>
          </div>
        </Card>
      </div>

      <div className="space-y-6 lg:sticky lg:top-6 lg:self-start">
        <Card title="Đăng bài">
          <div className="space-y-4">
            <label className="flex items-center gap-3 text-sm font-semibold text-ink">
              <input type="checkbox" name="isPublished" defaultChecked={p?.isPublished ?? true} className="size-5 accent-[#7b4a2d]" />
              Hiện trên website
            </label>
            <Field label="Ngày đăng" hint="Giờ Việt Nam">
              <input type="datetime-local" name="publishedAt" defaultValue={toLocalInput(p?.publishedAt ?? new Date())} className={inputCls} />
            </Field>
          </div>
        </Card>
        <Card title="Ảnh đại diện">
          {p?.thumbnail && (
            <div className="mb-3">
              <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-beige">
                <Image src={p.thumbnail} alt="" fill sizes="320px" className="object-cover" />
              </div>
              <label className="mt-2 flex items-center gap-2 text-xs">
                <input type="checkbox" name="removeThumbnail" /> Bỏ ảnh này
              </label>
            </div>
          )}
          <input type="file" name="thumbnail" accept="image/*" className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-beige file:px-4 file:py-2 file:font-semibold" />
        </Card>
        <div className="space-y-3">
          <FormMessage state={state} />
          <SubmitButton className="w-full">{p ? "Lưu bài viết" : "Đăng bài"}</SubmitButton>
        </div>
      </div>
    </form>
  );
}

"use client";

import Image from "next/image";
import { useActionState } from "react";
import { saveContact, saveHeroImage, saveStats } from "@/app/admin/actions/settings";
import { FormMessage, SubmitButton, type ActionResult } from "@/components/admin/client";
import { Card, Field, inputCls } from "@/components/admin/ui";
import type { Contact } from "@/lib/contact";

export function ContactForm({ contact: c }: { contact: Contact }) {
  const [state, action] = useActionState<ActionResult, FormData>(saveContact, null);
  const fe = state?.fieldErrors ?? {};
  return (
    <Card title="Thông tin liên hệ">
      <form action={action} className="grid gap-4 md:grid-cols-2">
        <Field label="Hotline chính *" error={fe.hotline} hint="Hiện ở header, nút gọi, footer.">
          <input name="hotline" defaultValue={c.hotline} inputMode="tel" className={inputCls} />
        </Field>
        <Field label="Hotline phụ" error={fe.hotline2}>
          <input name="hotline2" defaultValue={c.hotline2} inputMode="tel" className={inputCls} />
        </Field>
        <Field label="Số Zalo *" error={fe.zalo} hint="Mọi nút “Chat Zalo” mở tới zalo.me/số này.">
          <input name="zalo" defaultValue={c.zalo} inputMode="tel" className={inputCls} />
        </Field>
        <Field label="Email" error={fe.email}>
          <input name="email" type="email" defaultValue={c.email} className={inputCls} />
        </Field>
        <Field label="Địa chỉ" className="md:col-span-2">
          <input name="address" defaultValue={c.address} className={inputCls} />
        </Field>
        <Field label="Giờ làm việc">
          <input name="workingHours" defaultValue={c.workingHours} className={inputCls} />
        </Field>
        <Field label="Link Fanpage Facebook" error={fe.facebook}>
          <input name="facebook" defaultValue={c.facebook} placeholder="https://www.facebook.com/..." className={inputCls} />
        </Field>
        <Field label="Link Google Maps (nút Chỉ đường)" error={fe.mapUrl} className="md:col-span-2" hint="Mở Google Maps → Chia sẻ → Sao chép đường liên kết.">
          <input name="mapUrl" defaultValue={c.mapUrl} className={inputCls} />
        </Field>
        <div className="flex flex-wrap items-center justify-end gap-3 md:col-span-2">
          <FormMessage state={state} />
          <SubmitButton>Lưu thông tin liên hệ</SubmitButton>
        </div>
      </form>
    </Card>
  );
}

export function HeroForm({ current }: { current: string | null }) {
  const [state, action] = useActionState<ActionResult, FormData>(saveHeroImage, null);
  return (
    <Card title="Ảnh lớn trang chủ">
      <form action={action} className="space-y-4">
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-beige">
          {current ? (
            <Image src={current} alt="" fill sizes="480px" className="object-cover" />
          ) : (
            <p className="flex h-full items-center justify-center p-4 text-center text-sm">Đang dùng ảnh mặc định (ảnh tủ bếp chữ L).</p>
          )}
        </div>
        <input type="file" name="image" accept="image/*" className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-beige file:px-4 file:py-2 file:font-semibold" />
        <p className="text-xs">Nên dùng ảnh ngang, rõ nét, sáng (tối thiểu 1200px).</p>
        <div className="flex flex-wrap items-center justify-end gap-3">
          <FormMessage state={state} />
          {current && (
            <button name="reset" value="true" className="text-sm font-semibold text-body underline hover:text-ink">
              Dùng ảnh mặc định
            </button>
          )}
          <SubmitButton pendingText="Đang tải lên...">Đổi ảnh</SubmitButton>
        </div>
      </form>
    </Card>
  );
}

export function StatsForm({ stats }: { stats: { value: string; label: string }[] }) {
  const [state, action] = useActionState<ActionResult, FormData>(saveStats, null);
  const rows = [...stats, ...Array.from({ length: Math.max(0, 3 - stats.length) }, () => ({ value: "", label: "" }))];
  return (
    <Card title="Số liệu nổi bật (trang chủ)">
      <form action={action} className="space-y-3">
        <p className="text-xs">Hiện dưới tiêu đề lớn ở trang chủ. Chỉ ghi con số đúng sự thật.</p>
        {rows.map((s, i) => (
          <div key={i} className="grid grid-cols-[110px_1fr] gap-2">
            <input name="statValue" defaultValue={s.value} placeholder="10+ năm" className={inputCls} />
            <input name="statLabel" defaultValue={s.label} placeholder="kinh nghiệm" className={inputCls} />
          </div>
        ))}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
          <FormMessage state={state} />
          <SubmitButton>Lưu số liệu</SubmitButton>
        </div>
      </form>
    </Card>
  );
}

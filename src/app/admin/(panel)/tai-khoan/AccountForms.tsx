"use client";

import { useActionState } from "react";
import { changePassword, updateProfile } from "@/app/admin/actions/settings";
import { FormMessage, SubmitButton, type ActionResult } from "@/components/admin/client";
import { Card, Field, inputCls } from "@/components/admin/ui";

export function AccountForms({ name }: { name: string }) {
  const [profile, profileAction] = useActionState<ActionResult, FormData>(updateProfile, null);
  const [pw, pwAction] = useActionState<ActionResult, FormData>(changePassword, null);
  const fe = pw?.fieldErrors ?? {};
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card title="Thông tin">
        <form action={profileAction} className="space-y-4">
          <Field label="Tên hiển thị">
            <input name="name" defaultValue={name} className={inputCls} />
          </Field>
          <div className="flex items-center justify-end gap-3">
            <FormMessage state={profile} />
            <SubmitButton>Lưu</SubmitButton>
          </div>
        </form>
      </Card>
      <Card title="Đổi mật khẩu">
        {/* key: xoá trắng ô mật khẩu sau khi đổi thành công */}
        <form key={pw?.ok ? "done" : "form"} action={pwAction} className="space-y-4">
          <Field label="Mật khẩu hiện tại" error={fe.current}>
            <input name="current" type="password" autoComplete="current-password" className={inputCls} />
          </Field>
          <Field label="Mật khẩu mới" error={fe.next} hint="Ít nhất 10 ký tự.">
            <input name="next" type="password" autoComplete="new-password" className={inputCls} />
          </Field>
          <Field label="Nhập lại mật khẩu mới" error={fe.confirm}>
            <input name="confirm" type="password" autoComplete="new-password" className={inputCls} />
          </Field>
          <div className="flex items-center justify-end gap-3">
            <FormMessage state={pw} />
            <SubmitButton>Đổi mật khẩu</SubmitButton>
          </div>
        </form>
      </Card>
    </div>
  );
}

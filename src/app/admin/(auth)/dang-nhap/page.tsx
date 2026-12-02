import type { Metadata } from "next";
import { Suspense } from "react";
import { House } from "lucide-react";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Đăng nhập" };

export default function LoginPage(props: PageProps<"/admin/dang-nhap">) {
  return (
    <div className="flex min-h-dvh items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-yellow text-ink">
            <House className="size-7" strokeWidth={2.4} />
          </span>
          <h1 className="mt-4 text-2xl">Quản trị Huy Hoa</h1>
          <p className="mt-1 text-sm">Đăng nhập để quản lý website</p>
        </div>
        <Suspense>
          <LoginFormWithNext searchParams={props.searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function LoginFormWithNext({ searchParams }: { searchParams: PageProps<"/admin/dang-nhap">["searchParams"] }) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : "/admin";
  return <LoginForm next={next} />;
}

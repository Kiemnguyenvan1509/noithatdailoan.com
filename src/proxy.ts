import { NextResponse, type NextRequest } from "next/server";

/**
 * Kiểm tra nhanh ("optimistic"): chưa có cookie phiên thì chuyển thẳng sang trang đăng nhập (HTTP 307).
 * Đây KHÔNG phải lớp bảo mật chính – chữ ký cookie và tài khoản vẫn được kiểm tra trong requireAdmin().
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname.startsWith("/admin/dang-nhap")) return NextResponse.next();
  if (!request.cookies.has("hh_admin")) {
    const url = new URL("/admin/dang-nhap", request.url);
    if (pathname !== "/admin") url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};

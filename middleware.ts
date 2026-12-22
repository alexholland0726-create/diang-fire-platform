import { NextResponse, type NextRequest } from "next/server";

// 把 URL 语言段透传给根布局，根布局据此设 <html lang>（zh-CN / en）。
// 只处理 /zh、/en 开头的页面请求，不拦截 api/uploads/静态资源。
export function middleware(request: NextRequest) {
  const locale = request.nextUrl.pathname.startsWith("/en") ? "en" : "zh";
  const headers = new Headers(request.headers);
  headers.set("x-da-locale", locale);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/zh", "/zh/:path*", "/en", "/en/:path*"]
};

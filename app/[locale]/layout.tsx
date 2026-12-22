import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { organizationJsonLd } from "@/lib/seo";
import type { Locale } from "@/lib/site";

export const dynamic = "force-dynamic";

export default function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: { locale: Locale };
}) {
  // 未知语言段直接 404，不再吞成中文首页（/robots.txt、/sitemap.xml
  // 已由 app/robots.ts、app/sitemap.ts 静态路由接管）。
  if (params.locale !== "zh" && params.locale !== "en") {
    notFound();
  }
  return (
    <div data-locale={params.locale}>
      <JsonLd data={organizationJsonLd(params.locale)} />
      {children}
    </div>
  );
}

import { listProducts } from "@/lib/db";
import { DISPLAY_GROUPS } from "@/lib/framework";
import { SUBCATEGORIES } from "@/lib/taxonomy";
import { SELECTION_SLOTS } from "@/lib/selection-slots";
import { caseItems, getMarkets, getSolutions, insightItems } from "@/lib/routes";
import { absoluteUrl } from "@/lib/seo";
import type { Locale } from "@/lib/site";

// 产品清单运行时从数据文件生成（服务器合并数据后款数自动跟上），故强制动态。
export const dynamic = "force-dynamic";

type Entry = {
  url: string;
  alternates: { "zh-CN": string; en: string };
  changeFrequency: string;
  priority: number;
  lastModified?: Date;
};

/** XML 文本/属性转义：子分类 URL 带 & 参数，不转义会生成不合法 XML 被整份拒收。 */
function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * sitemap.xml：中英首页、产品中心与 10 个展示分类及其二级子类（含空类目选型询价页）、
 * 全部已发布产品，以及关于/解决方案/案例/知识库等公开页；排除 admin/portal/inquiry。
 * 每条带 zh/en hreflang 互指。
 * 不用 Next MetadataRoute.Sitemap 约定：Next 14.2 其序列化不转义 URL 中的 &，
 * 且预转义会被还原，带双参数的子分类 URL 会生成不合法 XML，故在此手动生成。
 */
export function GET(): Response {
  const entries: Entry[] = [];

  const push = (
    path: string,
    options: {
      query?: string;
      priority: number;
      changeFrequency: string;
      lastModified?: Date;
    }
  ) => {
    const urlFor = (locale: Locale) =>
      absoluteUrl(`/${locale}${path}${options.query ? `?${options.query}` : ""}`);
    for (const locale of ["zh", "en"] as Locale[]) {
      entries.push({
        url: urlFor(locale),
        alternates: { "zh-CN": urlFor("zh"), en: urlFor("en") },
        changeFrequency: options.changeFrequency,
        priority: options.priority,
        ...(options.lastModified ? { lastModified: options.lastModified } : {})
      });
    }
  };

  push("", { priority: 1, changeFrequency: "weekly" });
  push("/products", { priority: 0.9, changeFrequency: "weekly" });
  for (const group of DISPLAY_GROUPS) {
    push("/products", {
      query: `group=${group.key}`,
      priority: 0.8,
      changeFrequency: "weekly"
    });
  }
  for (const sub of SUBCATEGORIES) {
    push("/products", {
      query: `group=${sub.group}&sub=${sub.key}`,
      priority: 0.6,
      changeFrequency: "weekly"
    });
  }
  // 选型询价位独立页（首批 12 位 + 第二批 9 位）。
  for (const slot of SELECTION_SLOTS) {
    push(`/products/selection/${slot.slug}`, {
      priority: 0.6,
      changeFrequency: "weekly"
    });
  }

  const products = listProducts()
    .filter((p) => p.status === "PUBLISHED")
    .sort((a, b) => a.id - b.id);
  for (const product of products) {
    const updated = new Date(product.updatedAt);
    push(`/products/${product.id}`, {
      priority: 0.7,
      changeFrequency: "monthly",
      ...(Number.isNaN(updated.getTime()) ? {} : { lastModified: updated })
    });
  }

  push("/about", { priority: 0.5, changeFrequency: "monthly" });
  push("/solutions", { priority: 0.6, changeFrequency: "monthly" });
  for (const item of [...getSolutions(), ...getMarkets()]) {
    push(`/solutions/${item.key}`, { priority: 0.5, changeFrequency: "monthly" });
  }
  push("/cases", { priority: 0.5, changeFrequency: "monthly" });
  for (const item of caseItems) {
    push(`/cases/${item.key}`, { priority: 0.4, changeFrequency: "monthly" });
  }
  push("/insights", { priority: 0.5, changeFrequency: "monthly" });
  for (const item of insightItems) {
    push(`/insights/${item.key}`, { priority: 0.4, changeFrequency: "monthly" });
  }

  const body = entries
    .map((entry) =>
      [
        "<url>",
        `<loc>${escapeXml(entry.url)}</loc>`,
        `<xhtml:link rel="alternate" hreflang="zh-CN" href="${escapeXml(entry.alternates["zh-CN"])}" />`,
        `<xhtml:link rel="alternate" hreflang="en" href="${escapeXml(entry.alternates.en)}" />`,
        ...(entry.lastModified
          ? [`<lastmod>${entry.lastModified.toISOString()}</lastmod>`]
          : []),
        `<changefreq>${entry.changeFrequency}</changefreq>`,
        `<priority>${entry.priority}</priority>`,
        "</url>"
      ].join("\n")
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${body}\n</urlset>\n`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" }
  });
}

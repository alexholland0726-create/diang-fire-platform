import type { MetadataRoute } from "next";
import { listProducts } from "@/lib/db";
import { DISPLAY_GROUPS } from "@/lib/framework";
import { SUBCATEGORIES } from "@/lib/taxonomy";
import { caseItems, getMarkets, getSolutions, insightItems } from "@/lib/routes";
import { absoluteUrl } from "@/lib/seo";
import type { Locale } from "@/lib/site";

// 产品清单运行时从数据文件生成（服务器合并数据后款数自动跟上），故强制动态。
export const dynamic = "force-dynamic";

/**
 * sitemap.xml：中英首页、产品中心与 10 个展示分类及其二级子类（含空类目选型询价页）、全部已发布产品，
 * 以及关于/解决方案/案例/知识库等公开页；排除 admin/portal/inquiry。
 * 每条带 zh/en hreflang 互指。
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  const push = (
    path: string,
    options: {
      query?: string;
      priority: number;
      changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
      lastModified?: Date;
    }
  ) => {
    const urlFor = (locale: Locale) =>
      absoluteUrl(`/${locale}${path}${options.query ? `?${options.query}` : ""}`);
    for (const locale of ["zh", "en"] as Locale[]) {
      entries.push({
        url: urlFor(locale),
        ...(options.lastModified ? { lastModified: options.lastModified } : {}),
        changeFrequency: options.changeFrequency,
        priority: options.priority,
        alternates: {
          languages: {
            "zh-CN": urlFor("zh"),
            en: urlFor("en")
          }
        }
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

  return entries;
}

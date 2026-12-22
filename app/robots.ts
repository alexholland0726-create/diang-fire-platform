import type { MetadataRoute } from "next";
import { SITE_URL, absoluteUrl } from "@/lib/seo";

// robots.txt：公开页可抓，后台/客户中心/接口排除；询价页靠 noindex 元标签
// （需可抓取才能读到 noindex，故不在此 disallow），且不进 sitemap。
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/zh/admin",
          "/en/admin",
          "/zh/portal",
          "/en/portal",
          "/api/"
        ]
      }
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: SITE_URL
  };
}

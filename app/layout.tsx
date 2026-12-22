import type { Metadata } from "next";
import { headers } from "next/headers";
import { DEFAULT_OG_IMAGE, SITE_URL, absoluteUrl } from "@/lib/seo";
import "./globals.css";

// 全站默认 metadata（各页 generateMetadata 覆盖 title/description/canonical/OG）。
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "上海帝昂实业有限公司 | 消防救援装备与工业安全解决方案",
  description:
    "上海帝昂实业有限公司提供消防救援装备、空气呼吸器、消防服、灭火器及工业安全装备采购服务。",
  icons: {
    icon: "/brand/da-icon-white.png",
    shortcut: "/brand/da-icon-white.png",
    apple: "/brand/da-icon-white.png"
  },
  openGraph: {
    type: "website",
    locale: "zh_CN",
    siteName: "上海帝昂实业有限公司",
    title: "上海帝昂实业有限公司 | 消防救援装备与工业安全解决方案",
    description:
      "上海帝昂实业有限公司提供消防救援装备、空气呼吸器、消防服、灭火器及工业安全装备采购服务。",
    images: [{ url: absoluteUrl(DEFAULT_OG_IMAGE), alt: "上海帝昂实业有限公司" }]
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  // 语言段由 middleware 透传（/en → en，其余 zh-CN），英文页不再声明为中文。
  const lang = headers().get("x-da-locale") === "en" ? "en" : "zh-CN";
  return (
    <html lang={lang}>
      <body>{children}</body>
    </html>
  );
}

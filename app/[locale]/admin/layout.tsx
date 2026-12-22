import { NOINDEX_METADATA } from "@/lib/seo";

// 管理后台全部页面不进搜索引擎索引（robots.txt 亦 disallow）。
export const metadata = NOINDEX_METADATA;

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

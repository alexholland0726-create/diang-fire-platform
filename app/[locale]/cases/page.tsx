import Link from "next/link";
import { ArrowRight, Building2 } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { SiteFooter } from "@/components/site-footer";
import { caseItems } from "@/lib/routes";
import { companyShortName, pageMetadata } from "@/lib/seo";
import { type Locale } from "@/lib/site";

export const dynamic = "force-dynamic";

export function generateMetadata({ params }: { params: { locale: Locale } }) {
  const locale = params.locale === "en" ? "en" : "zh";
  const isZh = locale === "zh";
  const names = caseItems.map((item) => (isZh ? item.zh : item.en)).join(isZh ? "、" : ", ");
  return pageMetadata({
    locale,
    path: "/cases",
    title: `${isZh ? "案例场景" : "Cases"} | ${companyShortName(locale)}`,
    description: isZh
      ? `按客户场景进入配置路径：${names}。`
      : `Open configuration paths by customer scenario: ${names}.`
  });
}

export default function CasesPage({ params }: { params: { locale: Locale } }) {
  const locale = params.locale === "en" ? "en" : "zh";
  const isZh = locale === "zh";

  return (
    <main className="min-h-screen bg-mist">
      <header className="border-b border-ink/10 bg-white">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5">
          <Link href={`/${locale}`}><BrandLogo /></Link>
          <Link href={`/${locale}/products`} className="text-sm font-semibold text-ink hover:text-gold">{isZh ? "产品中心" : "Products"}</Link>
        </div>
      </header>
      <section className="bg-ink px-5 py-14 text-white">
        <div className="mx-auto max-w-7xl">
          <div className="text-sm font-semibold uppercase tracking-[0.18em] text-gold">{isZh ? "案例场景" : "Cases"}</div>
          <h1 className="mt-4 max-w-3xl text-balance text-[28px] font-semibold leading-snug sm:text-4xl md:text-5xl">{isZh ? "按客户场景进入配置路径" : "Open Configuration Paths by Customer Scenario"}</h1>
        </div>
      </section>
      <section className="px-5 py-10">
        <div className="mx-auto grid max-w-7xl gap-5 md:grid-cols-3">
          {caseItems.map((item) => (
            <Link key={item.key} href={`/${locale}/cases/${item.key}`} className="group rounded-md border border-ink/10 bg-white p-6 shadow-soft transition hover:-translate-y-1 hover:border-gold">
              <Building2 className="h-8 w-8 text-gold" />
              <h2 className="mt-5 text-xl font-semibold text-ink">{isZh ? item.zh : item.en}</h2>
              <p className="mt-3 min-h-24 leading-7 text-steel">{isZh ? item.descZh : item.descEn}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-ink group-hover:text-gold">{isZh ? "查看案例" : "View case"} <ArrowRight className="h-4 w-4" /></span>
            </Link>
          ))}
        </div>
      </section>
      <SiteFooter locale={locale} />
    </main>
  );
}

import Link from "next/link";
import { Mail, MapPin, Phone, Plus } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { SiteFooter } from "@/components/site-footer";
import { InquiryForm } from "@/components/inquiry-form";
import { NOINDEX_METADATA } from "@/lib/seo";
import { site, type Locale } from "@/lib/site";
import { DISPLAY_GROUPS } from "@/lib/framework";

// 询价表单页不进索引、不进 sitemap（robots.txt 不 disallow，以便读到 noindex）。
export const metadata = NOINDEX_METADATA;

export default function InquiryPage({
  params,
  searchParams
}: {
  params: { locale: Locale };
  searchParams?: { category?: string; item?: string; product?: string };
}) {
  const isZh = params.locale !== "en";
  const initialCategory = searchParams?.category || "";
  const initialMessage = [searchParams?.product, searchParams?.item].filter(Boolean).join("\n");

  return (
    <main className="min-h-screen bg-white">
      <header className="border-b border-ink/10 bg-white">
        <div className="mx-auto flex min-h-20 max-w-7xl flex-col items-start justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center">
          <Link href={`/${params.locale}`} className="min-w-0">
            <BrandLogo />
          </Link>
          <Link href={`/${params.locale}/portal`} className="text-sm font-semibold text-ink">
            {isZh ? "客户中心" : "Client Portal"}
          </Link>
        </div>
      </header>
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-12 lg:grid-cols-[1fr_0.75fr]">
        <div>
          <div className="text-sm font-semibold uppercase tracking-[0.18em] text-gold">
            {isZh ? "采购询价" : "Request a Quote"}
          </div>
          <h1 className="mt-3 text-3xl font-semibold text-ink md:text-4xl">
            {isZh ? "提交消防装备采购需求" : "Submit Fire Equipment Requirements"}
          </h1>
          <p className="mt-5 max-w-2xl leading-8 text-steel">
            {isZh
              ? "填写产品、数量、项目场景和联系方式后，后台销售人员可在询价管理中跟进、备注、报价和归档。"
              : "Submit products, quantities, project context, and contact details for sales follow-up, quoting, and tracking."}
          </p>
          <InquiryForm
            isZh={isZh}
            categories={DISPLAY_GROUPS.map((group) => ({ zh: group.nameZh, en: group.nameEn }))}
            initialCategory={initialCategory}
            initialMessage={initialMessage}
          />
        </div>
        <aside className="space-y-5">
          <section className="rounded-md bg-ink p-6 text-white">
            <h2 className="text-xl font-semibold">{isZh ? "常用产品分类" : "Common Categories"}</h2>
            <div className="mt-5 space-y-3">
              {DISPLAY_GROUPS.map((group) => (
                <Link
                  key={group.key}
                  href={`/${params.locale}/inquiry?category=${encodeURIComponent(isZh ? group.nameZh : group.nameEn)}`}
                  className="flex w-full items-center justify-between rounded-md border border-white/12 px-4 py-3 text-left text-sm text-white/78"
                >
                  {isZh ? group.nameZh : group.nameEn}
                  <Plus className="h-4 w-4 text-gold" />
                </Link>
              ))}
            </div>
          </section>
          <section className="rounded-md border border-ink/10 p-6">
            <h2 className="text-xl font-semibold text-ink">{isZh ? "联系方式" : "Contact"}</h2>
            <div className="mt-5 space-y-4 text-sm text-steel">
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-gold" />
                <span>{site.phone} / {site.mobile}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-gold" />
                {site.email}
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-gold" />
                {isZh ? site.addressZh : site.addressEn}
              </div>
            </div>
          </section>
        </aside>
      </section>
      <SiteFooter locale={params.locale} />
    </main>
  );
}

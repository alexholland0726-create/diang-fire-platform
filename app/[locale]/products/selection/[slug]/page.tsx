import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { listProducts } from "@/lib/db";
import { DISPLAY_GROUPS, displayBrand, displayName, displaySummary, fwStrings } from "@/lib/framework";
import { selectionSlotBySlug } from "@/lib/selection-slots";
import { NOINDEX_METADATA, companyShortName, pageMetadata, truncateDescription } from "@/lib/seo";
import { productSubcategoryKey } from "@/lib/taxonomy";
import type { Locale } from "@/lib/site";

export const dynamic = "force-dynamic";

/**
 * 选型询价位页（首批 12 位 + 第二批 9 位）：不是具体产品页，不写品牌、型号、参数数值与价格。
 * 版式复用目录页空类目选型询价入口（白卡 + 选型要点 + 红色询价 CTA + 销售联系方式），
 * 标题/描述每页独立、含选型位名称；英文与现有选型页同一口径。
 */
export function generateMetadata({
  params
}: {
  params: { locale: Locale; slug: string };
}): Metadata {
  const locale = params.locale === "en" ? "en" : "zh";
  const isZh = locale === "zh";
  const slot = selectionSlotBySlug(params.slug);
  if (!slot) return NOINDEX_METADATA;
  const group = DISPLAY_GROUPS.find((g) => g.key === slot.group);
  const name = isZh ? slot.nameZh : slot.nameEn;
  const groupName = group ? (isZh ? group.nameZh : group.nameEn) : "";
  return pageMetadata({
    locale,
    path: `/products/selection/${slot.slug}`,
    title: isZh
      ? `${name}选型询价 · ${groupName} | ${companyShortName(locale)}`
      : `${name} Selection Inquiry · ${groupName} | ${companyShortName(locale)}`,
    description: truncateDescription(
      isZh
        ? `${name}选型询价：${slot.scenarioZh}按场景与规格询价，价格与交期以销售报价为准。`
        : `${name} selection inquiry: ${slot.scenarioEn} Quote-based pricing by scenario and specification.`
    ),
    image: group?.thumb,
    imageAlt: name
  });
}

export default function SelectionSlotPage({
  params
}: {
  params: { locale: Locale; slug: string };
}) {
  const locale = params.locale === "en" ? "en" : "zh";
  const isZh = locale === "zh";
  const t = fwStrings(locale);
  const slot = selectionSlotBySlug(params.slug);
  if (!slot) notFound();
  const group = DISPLAY_GROUPS.find((g) => g.key === slot.group);
  const name = isZh ? slot.nameZh : slot.nameEn;
  const groupName = group ? (isZh ? group.nameZh : group.nameEn) : "";

  // 关联子类已有在售产品时（如液压破拆 2 款），页末列出供参考，不冒充选型位本身。
  const related = slot.subcategoryKey
    ? listProducts().filter(
        (p) => p.status === "PUBLISHED" && productSubcategoryKey(p) === slot.subcategoryKey
      )
    : [];

  const inquiryHref = `/${locale}/inquiry?category=${encodeURIComponent(
    groupName
  )}&product=${encodeURIComponent(
    isZh ? `${slot.nameZh}选型询价` : `${slot.nameEn} selection inquiry`
  )}`;

  return (
    <>
      <SiteHeader locale={locale} variant="site" light />
      <main className="min-h-screen bg-[#f2efea] pb-16 pt-[76px] text-[#241f21]">
        <div className="mx-auto max-w-7xl px-5">
          <div className="pt-10">
            <div className="text-sm text-[#7a716d]">
              <Link href={`/${locale}`} className="hover:underline">
                {t.home}
              </Link>
              {" / "}
              <Link href={`/${locale}/products`} className="hover:underline">
                {t.products}
              </Link>
              {" / "}
              <Link
                href={`/${locale}/products?group=${slot.group}`}
                className="hover:underline"
              >
                {groupName}
              </Link>
              {" / "}
              {name}
            </div>
            <h1 className="t-2 mt-4">
              {name}
              {isZh ? "选型询价" : " — Selection Inquiry"}
            </h1>
            <p className="t-8 mt-4 max-w-3xl text-[#524945]">{t.noProductsNote}</p>
          </div>

          <div className="mt-8 rounded-md border border-[#d2cdc4] bg-white p-8">
            <div className="text-sm font-bold">{t.applicableScenario}</div>
            <p className="mt-2 max-w-3xl text-sm leading-7 text-[#524945]">
              {isZh ? slot.scenarioZh : slot.scenarioEn}
            </p>

            <div className="mt-6 text-sm font-bold">
              {isZh ? "关键参数口径（询价时需确认）" : "Key parameters to confirm"}
            </div>
            <dl className="mt-3 divide-y divide-[#ebe7df]">
              {slot.params.map((param) => (
                <div
                  key={param.nameZh}
                  className="grid gap-1 py-3 sm:grid-cols-[220px_1fr] sm:gap-6"
                >
                  <dt className="text-sm font-semibold">
                    {isZh ? param.nameZh : param.nameEn}
                  </dt>
                  <dd className="text-sm leading-7 text-[#524945]">
                    {isZh ? param.noteZh : param.noteEn}
                  </dd>
                </div>
              ))}
            </dl>

            {slot.noteZh || slot.noteEn ? (
              <p className="mt-5 max-w-3xl border-l-2 border-[#191878] pl-4 text-sm leading-7 text-[#524945]">
                {isZh ? slot.noteZh : slot.noteEn}
              </p>
            ) : null}

            <p className="mt-4 max-w-3xl text-sm leading-7 text-[#524945]">
              {isZh
                ? "询价时请一并说明使用场景、采购数量与期望交付时间，销售确认选型、货期与报价。站内不标价，价格与交期以销售报价为准。"
                : "Please include the use case, quantity and expected delivery in your inquiry. Sales will confirm selection, lead time and pricing; no prices are listed on this site."}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <Link
                href={inquiryHref}
                className="inline-flex h-12 items-center rounded-md bg-[#E60013] px-5 text-sm font-bold text-white"
              >
                {t.inquireCategory}
              </Link>
              <span className="text-sm text-[#524945]">
                {t.contactSales}：
                <a href="tel:02158073572" className="font-semibold text-[#191878]">
                  021-58073572
                </a>
                　
                <a href="mailto:sales@da-fire.com" className="font-semibold text-[#191878]">
                  sales@da-fire.com
                </a>
              </span>
            </div>
          </div>

          {related.length ? (
            <div className="mt-10">
              <div className="t-6">
                {isZh ? "该子类在售产品" : "Listed products in this subcategory"}
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {related.map((product) => (
                  <article key={product.id} className="fw-prod-card">
                    <Link
                      className="fw-prod-img"
                      href={`/${locale}/products/${product.id}?from=${encodeURIComponent(
                        `/${locale}/products/selection/${slot.slug}`
                      )}`}
                    >
                      {product.imageUrl ? (
                        <img src={product.imageUrl} alt={displayName(product, locale)} />
                      ) : (
                        <span className="fw-ph" aria-hidden="true" />
                      )}
                    </Link>
                    <div className="fw-prod-body">
                      <span className="fw-prod-brand">
                        {displayBrand(product, locale) ||
                          (isZh ? product.categoryNameZh : product.categoryNameEn)}
                      </span>
                      <h3>{displayName(product, locale)}</h3>
                      <p>{displaySummary(product, locale)}</p>
                      <div className="fw-prod-links">
                        <Link href={`/${locale}/products/${product.id}`}>{t.detail}</Link>
                        <Link
                          href={`/${locale}/inquiry?product=${encodeURIComponent(
                            displayName(product, locale)
                          )}`}
                        >
                          {t.inquire}
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-10">
            <Link
              href={`/${locale}/products?group=${slot.group}`}
              className="text-sm font-semibold text-[#191878] hover:underline"
            >
              {t.backToCategory}
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}

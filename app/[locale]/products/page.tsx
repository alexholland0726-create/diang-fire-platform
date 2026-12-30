import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { listProducts } from "@/lib/db";
import { displayBrand, displayName, displaySummary, fwStrings, productsForGroup, resolveGroupKey } from "@/lib/framework";
import { getDisplayGroups } from "@/lib/framework-server";
import { companyShortName, pageMetadata } from "@/lib/seo";
import { productSubcategoryKey, resolveSubcategoryKey, subcategoriesForGroup } from "@/lib/taxonomy";
import { selectionSlotsForGroup } from "@/lib/selection-slots";
import type { Locale } from "@/lib/site";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 12;

/**
 * 分类页独立标题/描述：全部产品、10 个展示大类、二级子类（含空类目选型询价页）各一份（中英分开），
 * canonical 保留有效的 group/sub/page 参数（旧参数 wear/gas 归一到新类目），无效参数回落到全部产品。
 */
export function generateMetadata({
  params,
  searchParams
}: {
  params: { locale: Locale };
  searchParams?: { group?: string; sub?: string; page?: string };
}): Metadata {
  const locale = params.locale === "en" ? "en" : "zh";
  const isZh = locale === "zh";
  const t = fwStrings(locale);
  const groups = getDisplayGroups();
  const legacyFire = searchParams?.group === "fire";
  const group = groups.find((g) => g.key === resolveGroupKey(searchParams?.group));
  const sub =
    group && searchParams?.sub
      ? subcategoriesForGroup(group.key).find(
          (s) => s.key === resolveSubcategoryKey(searchParams.sub)
        )
      : undefined;

  const allProducts = listProducts().filter((p) => p.status === "PUBLISHED");
  const groupProducts = legacyFire
    ? allProducts.filter((p) =>
        ["fire-helmet", "hydraulic-rescue-tools"].includes(productSubcategoryKey(p))
      )
    : group
      ? productsForGroup(group, allProducts)
      : allProducts;
  const filtered = sub
    ? groupProducts.filter((p) => productSubcategoryKey(p) === sub.key)
    : groupProducts;
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, Number(searchParams?.page) || 1), totalPages);

  const query = new URLSearchParams();
  if (legacyFire) query.set("group", "fire");
  else if (group) query.set("group", group.key);
  if (group && sub) query.set("sub", sub.key);
  if (page > 1) query.set("page", String(page));

  const groupName = legacyFire
    ? isZh
      ? "消防救援装备"
      : "Fire & Rescue Equipment"
    : group
      ? isZh
        ? group.nameZh
        : group.nameEn
      : "";
  const subName = sub ? (isZh ? sub.nameZh : sub.nameEn) : "";
  const head = sub
    ? `${subName} · ${groupName}`
    : group || legacyFire
      ? groupName
      : t.catalogTitle;
  const pageSuffix = page > 1 ? (isZh ? `（第 ${page} 页）` : ` (Page ${page})`) : "";
  const chips = group ? (isZh ? group.chipsZh : group.chipsEn).join(isZh ? "、" : ", ") : "";

  return pageMetadata({
    locale,
    path: "/products",
    query: query.toString() || undefined,
    // 无类目时 head 本身就是 catalogTitle，只留一份，避免「产品中心 | 产品中心」重复。
    title:
      group || legacyFire
        ? `${head}${pageSuffix} | ${t.catalogTitle} | ${companyShortName(locale)}`
        : `${head}${pageSuffix} | ${companyShortName(locale)}`,
    description:
      group || legacyFire
        ? filtered.length > 0
          ? isZh
            ? `${groupName}：${chips}。共 ${filtered.length} 款，按型号询价，价格与交期以销售报价为准。`
            : `${groupName}: ${chips}. ${filtered.length} products, quote-based pricing by model.`
          : isZh
            ? `${sub ? `${sub.nameZh}选型询价` : `${groupName}选型询价`}：${sub?.scopeZh || group?.introZh || ""}按场景与规格询价，价格与交期以销售报价为准。`
            : `${sub ? `${sub.nameEn} selection inquiry` : `${groupName} selection inquiry`}: ${sub?.scopeEn || group?.introEn || ""} Quote-based pricing by scenario and specification.`
        : t.catalogLede,
    image: group ? group.thumb : "/site-images/card-all-products.jpg",
    imageAlt: head
  });
}

function pageHref(locale: Locale, group: string, page: number, sub?: string) {
  const query = new URLSearchParams();
  if (group !== "all") query.set("group", group);
  if (group !== "all" && sub) query.set("sub", sub);
  if (page > 1) query.set("page", String(page));
  const qs = query.toString();
  return `/${locale}/products${qs ? `?${qs}` : ""}`;
}

/**
 * 分类目录页（2026-12-23 扩到 10 一级类）：
 * 横排分类卡（全部 + 10 类）+ 二级子类筛选行（含 0 款子类）+ 大图产品网格（每页 12 款）+ 分页。
 * 筛选状态进 URL query（?group=resp&sub=scba&page=2），可分享、可返回恢复；
 * 旧参数 wear/gas 归一到新类目，fire 为旧组合类（头盔+液压工具）兼容展示。
 * 款数运行时算出并如实显示（含 0）；空类目/空子类做成选型询价入口，
 * 无图产品用中性色块占位、不带文字。
 * 详情返回恢复原分类 / 页码：详情链接带 from 参数，详情页用它作返回地址。
 */
export default function ProductsPage({
  params,
  searchParams
}: {
  params: { locale: Locale };
  searchParams?: { group?: string; sub?: string; page?: string };
}) {
  const locale = params.locale === "en" ? "en" : "zh";
  const isZh = locale === "zh";
  const t = fwStrings(locale);
  const groups = getDisplayGroups();
  const legacyFire = searchParams?.group === "fire";
  const activeGroup = legacyFire ? "fire" : resolveGroupKey(searchParams?.group) || "all";
  const activeGroupDef = groups.find((g) => g.key === activeGroup);
  const page = Math.max(1, Number(searchParams?.page) || 1);

  const allProducts = listProducts().filter((p) => p.status === "PUBLISHED");
  const groupProducts = legacyFire
    ? allProducts.filter((p) =>
        ["fire-helmet", "hydraulic-rescue-tools"].includes(productSubcategoryKey(p))
      )
    : activeGroup === "all" || !activeGroupDef
      ? allProducts
      : productsForGroup(activeGroupDef, allProducts);

  // 二级子类筛选：只在大类内出现；sub 不属于当前大类时忽略（回落到全部）。
  const groupSubs = activeGroupDef ? subcategoriesForGroup(activeGroupDef.key) : [];
  const activeSubDef =
    activeGroupDef && searchParams?.sub
      ? groupSubs.find((sub) => sub.key === resolveSubcategoryKey(searchParams.sub))
      : undefined;
  const subCounts = new Map(
    groupSubs.map((sub) => [
      sub.key,
      groupProducts.filter((p) => productSubcategoryKey(p) === sub.key).length
    ])
  );
  const filtered = activeSubDef
    ? groupProducts.filter((p) => productSubcategoryKey(p) === activeSubDef.key)
    : groupProducts;

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageProducts = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const catalogUrl = pageHref(locale, activeGroup, safePage, activeSubDef?.key);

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
              {t.products}
            </div>
            <h1 className="t-2 mt-4">{t.catalogTitle}</h1>
            <p className="t-8 mt-4 max-w-3xl text-[#524945]">{t.catalogLede}</p>
          </div>

          {/* 横排分类卡 */}
          <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            <Link
              href={pageHref(locale, "all", 1)}
              className={`fw-cat-card${activeGroup === "all" ? " on" : ""}`}
            >
              <span className="fw-cat-thumb" style={{ backgroundImage: "url(/site-images/card-all-products.jpg)" }} />
              <span className="fw-cat-name">{t.allProducts}</span>
              <span className="fw-cat-count">{t.totalCount(allProducts.length)}</span>
            </Link>
            {groups.map((group) => (
              <Link
                key={group.key}
                href={pageHref(locale, group.key, 1)}
                className={`fw-cat-card${activeGroup === group.key ? " on" : ""}`}
              >
                <span className="fw-cat-thumb" style={{ backgroundImage: `url(${group.thumb})` }} />
                <span className="fw-cat-name">{isZh ? group.nameZh : group.nameEn}</span>
                <span className="fw-cat-count">{t.totalCount(group.count)}</span>
              </Link>
            ))}
          </div>

          {/* 结果数 */}
          <div className="mt-8 flex flex-wrap items-baseline gap-3 border-b border-[#d2cdc4] pb-4">
            <span className="t-6">
              {legacyFire
                ? isZh
                  ? "消防救援装备"
                  : "Fire & Rescue Equipment"
                : activeGroupDef
                  ? `${isZh ? activeGroupDef.nameZh : activeGroupDef.nameEn}${
                    activeSubDef
                      ? ` / ${isZh ? activeSubDef.nameZh : activeSubDef.nameEn}`
                      : ""
                  }`
                : t.allProducts}
            </span>
            <span className="text-sm text-[#7a716d]">
              {t.totalCount(filtered.length)} · {t.perPageNote}
            </span>
          </div>
          {activeGroupDef && !activeSubDef ? (
            <p className="mt-3 max-w-3xl text-sm leading-7 text-[#524945]">
              {isZh ? activeGroupDef.introZh : activeGroupDef.introEn}
            </p>
          ) : null}

          {/* 二级子类筛选行（选大类后出现，移动端横向滚动） */}
          {activeGroupDef && groupSubs.length > 0 ? (
            <nav className="fw-sub-row" aria-label={isZh ? "二级分类" : "Subcategories"}>
              <Link
                href={pageHref(locale, activeGroup, 1)}
                className={`fw-sub-btn${!activeSubDef ? " on" : ""}`}
                aria-current={!activeSubDef ? "true" : undefined}
              >
                {isZh ? "全部" : "All"}
                <span className="fw-sub-count">{groupProducts.length}</span>
              </Link>
              {groupSubs.map((sub) => (
                  <Link
                    key={sub.key}
                    href={pageHref(locale, activeGroup, 1, sub.key)}
                    className={`fw-sub-btn${activeSubDef?.key === sub.key ? " on" : ""}`}
                    aria-current={activeSubDef?.key === sub.key ? "true" : undefined}
                  >
                    {isZh ? sub.nameZh : sub.nameEn}
                    <span className="fw-sub-count">{subCounts.get(sub.key) ?? 0}</span>
                  </Link>
              ))}
            </nav>
          ) : null}

          {/* 选型询价位（首批 12 位 + 第二批 9 位）：类目页入口卡，点进独立选型页；
              选型位不是产品款数，类目计数仍只算已发布产品。 */}
          {activeGroupDef && !activeSubDef && selectionSlotsForGroup(activeGroupDef.key).length ? (
            <section className="mt-6" aria-label={isZh ? "选型询价位" : "Selection inquiry"}>
              <div className="text-sm font-bold">
                {isZh ? "选型询价位" : "Selection inquiry"}
                <span className="ml-2 font-normal text-[#7a716d]">
                  {isZh
                    ? "按场景与规格选型询价，不等具体型号"
                    : "Quote by scenario and specification, no model needed"}
                </span>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {selectionSlotsForGroup(activeGroupDef.key).map((slot) => (
                  <Link
                    key={slot.slug}
                    href={`/${locale}/products/selection/${slot.slug}`}
                    className="rounded-md border border-[#d2cdc4] bg-white p-5 transition-colors hover:border-[#191878]"
                  >
                    <span className="block text-base font-semibold">
                      {isZh ? slot.nameZh : slot.nameEn}
                    </span>
                    <span className="mt-2 block text-sm leading-6 text-[#524945]">
                      {isZh ? slot.scenarioZh : slot.scenarioEn}
                    </span>
                    <span className="mt-3 block text-sm font-semibold text-[#191878]">
                      {isZh ? "查看选型口径 →" : "View selection scope →"}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          {/* 产品网格 */}
          {pageProducts.length ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {pageProducts.map((product) => (
                <article key={product.id} className="fw-prod-card">
                  <Link
                    className="fw-prod-img"
                    href={`/${locale}/products/${product.id}?from=${encodeURIComponent(catalogUrl)}`}
                  >
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt={displayName(product, locale)} />
                    ) : (
                      <span className="fw-ph" aria-hidden="true" />
                    )}
                  </Link>
                  <div className="fw-prod-body">
                    <span className="fw-prod-brand">
                      {displayBrand(product, locale) || (isZh ? product.categoryNameZh : product.categoryNameEn)}
                    </span>
                    <h3>{displayName(product, locale)}</h3>
                    <p>{displaySummary(product, locale)}</p>
                    <div className="fw-prod-links">
                      <Link
                        href={`/${locale}/products/${product.id}?from=${encodeURIComponent(catalogUrl)}`}
                      >
                        {t.detail}
                      </Link>
                      <Link
                        href={`/${locale}/inquiry?product=${encodeURIComponent(displayName(product, locale))}`}
                      >
                        {t.inquire}
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-md border border-[#d2cdc4] bg-white p-8">
              <div className="text-lg font-semibold">
                {t.noProducts}
                {activeSubDef
                  ? `：${isZh ? activeSubDef.nameZh : activeSubDef.nameEn}`
                  : activeGroupDef
                    ? `：${isZh ? activeGroupDef.nameZh : activeGroupDef.nameEn}`
                    : ""}
              </div>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-[#524945]">
                {(activeSubDef
                  ? isZh
                    ? activeSubDef.scopeZh
                    : activeSubDef.scopeEn
                  : activeGroupDef
                    ? isZh
                      ? activeGroupDef.introZh
                      : activeGroupDef.introEn
                    : undefined) || t.noProductsNote}
              </p>
              {activeSubDef?.selectionZh || activeSubDef?.selectionEn ? (
                <>
                  <div className="mt-5 text-sm font-bold">{t.selectionPoints}</div>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-7 text-[#524945]">
                    {(isZh ? activeSubDef.selectionZh : activeSubDef.selectionEn)
                      ?.split(isZh ? "；" : "; ")
                      .map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                  </ul>
                </>
              ) : null}
              <p className="mt-4 max-w-3xl text-sm leading-7 text-[#524945]">{t.noProductsNote}</p>
              <div className="mt-5 flex flex-wrap items-center gap-4">
                <Link
                  href={`/${locale}/inquiry?category=${encodeURIComponent(
                    activeGroupDef ? (isZh ? activeGroupDef.nameZh : activeGroupDef.nameEn) : ""
                  )}&product=${encodeURIComponent(
                    activeSubDef
                      ? `${isZh ? activeSubDef.nameZh : activeSubDef.nameEn}${isZh ? "选型询价" : " selection inquiry"}`
                      : activeGroupDef
                        ? `${isZh ? activeGroupDef.nameZh : activeGroupDef.nameEn}${isZh ? "选型询价" : " selection inquiry"}`
                        : ""
                  )}`}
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
          )}

          {/* 分页 */}
          {totalPages > 1 ? (
            <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <Link
                  key={n}
                  href={pageHref(locale, activeGroup, n, activeSubDef?.key)}
                  aria-current={n === safePage ? "page" : undefined}
                  className={`fw-pager-btn${n === safePage ? " on" : ""}`}
                >
                  {n}
                </Link>
              ))}
            </div>
          ) : null}

        </div>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}

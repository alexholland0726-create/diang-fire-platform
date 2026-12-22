import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { listProducts } from "@/lib/db";
import { displayName, displaySummary, fwStrings, productsForGroup } from "@/lib/framework";
import { getDisplayGroups } from "@/lib/framework-server";
import { companyShortName, pageMetadata } from "@/lib/seo";
import { productSubcategoryKey, subcategoriesForGroup } from "@/lib/taxonomy";
import type { Locale } from "@/lib/site";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 12;

/**
 * 分类页独立标题/描述：全部产品、6 个展示大类、二级子类各一份（中英分开），
 * canonical 保留有效的 group/sub/page 参数，无效参数回落到全部产品。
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
  const group = groups.find((g) => g.key === searchParams?.group);
  const sub =
    group && searchParams?.sub
      ? subcategoriesForGroup(group.key).find((s) => s.key === searchParams.sub)
      : undefined;

  const allProducts = listProducts().filter((p) => p.status === "PUBLISHED");
  const groupProducts = group ? productsForGroup(group, allProducts) : allProducts;
  const filtered = sub
    ? groupProducts.filter((p) => productSubcategoryKey(p) === sub.key)
    : groupProducts;
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, Number(searchParams?.page) || 1), totalPages);

  const query = new URLSearchParams();
  if (group) query.set("group", group.key);
  if (group && sub) query.set("sub", sub.key);
  if (page > 1) query.set("page", String(page));

  const groupName = group ? (isZh ? group.nameZh : group.nameEn) : "";
  const subName = sub ? (isZh ? sub.nameZh : sub.nameEn) : "";
  const head = sub
    ? `${subName} · ${groupName}`
    : group
      ? groupName
      : t.catalogTitle;
  const pageSuffix = page > 1 ? (isZh ? `（第 ${page} 页）` : ` (Page ${page})`) : "";
  const chips = group ? (isZh ? group.chipsZh : group.chipsEn).join(isZh ? "、" : ", ") : "";

  return pageMetadata({
    locale,
    path: "/products",
    query: query.toString() || undefined,
    title: `${head}${pageSuffix} | ${t.catalogTitle} | ${companyShortName(locale)}`,
    description: group
      ? isZh
        ? `${groupName}：${chips}。共 ${filtered.length} 款，按型号询价，价格与交期以销售报价为准。`
        : `${groupName}: ${chips}. ${filtered.length} products, quote-based pricing by model.`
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
 * 分类目录页（目录页高保真稿 2026-12-10 的框架实现）：
 * 横排 6 张分类卡 + 二级子类筛选行 + 大图产品网格（每页 12 款）+ 分页；点产品进详情页。
 * 筛选状态进 URL query（?group=resp&sub=scba&page=2），可分享、可返回恢复。
 * 展示分类按数据分类中文名匹配（服务端解析），款数运行时算出；
 * 当前无产品的分类卡不显示款数，无图产品用中性色块占位、不带文字。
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
  const activeGroup = searchParams?.group || "all";
  const activeGroupDef = groups.find((g) => g.key === activeGroup);
  const page = Math.max(1, Number(searchParams?.page) || 1);

  const allProducts = listProducts().filter((p) => p.status === "PUBLISHED");
  const groupProducts =
    activeGroup === "all" || !activeGroupDef
      ? allProducts
      : productsForGroup(activeGroupDef, allProducts);

  // 二级子类筛选：只在大类内出现；sub 不属于当前大类时忽略（回落到全部）。
  const groupSubs = activeGroupDef ? subcategoriesForGroup(activeGroupDef.key) : [];
  const activeSubDef =
    activeGroupDef && searchParams?.sub
      ? groupSubs.find((sub) => sub.key === searchParams.sub)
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
                {group.count > 0 ? (
                  <span className="fw-cat-count">{t.totalCount(group.count)}</span>
                ) : null}
              </Link>
            ))}
          </div>

          {/* 结果数 */}
          <div className="mt-8 flex flex-wrap items-baseline gap-3 border-b border-[#d2cdc4] pb-4">
            <span className="t-6">
              {activeGroupDef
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

          {/* 二级子类筛选行（选大类后出现，移动端横向滚动） */}
          {activeGroupDef && groupSubs.length > 1 ? (
            <nav className="fw-sub-row" aria-label={isZh ? "二级分类" : "Subcategories"}>
              <Link
                href={pageHref(locale, activeGroup, 1)}
                className={`fw-sub-btn${!activeSubDef ? " on" : ""}`}
                aria-current={!activeSubDef ? "true" : undefined}
              >
                {isZh ? "全部" : "All"}
                <span className="fw-sub-count">{groupProducts.length}</span>
              </Link>
              {groupSubs
                .filter((sub) => (subCounts.get(sub.key) ?? 0) > 0)
                .map((sub) => (
                  <Link
                    key={sub.key}
                    href={pageHref(locale, activeGroup, 1, sub.key)}
                    className={`fw-sub-btn${activeSubDef?.key === sub.key ? " on" : ""}`}
                    aria-current={activeSubDef?.key === sub.key ? "true" : undefined}
                  >
                    {isZh ? sub.nameZh : sub.nameEn}
                    <span className="fw-sub-count">{subCounts.get(sub.key)}</span>
                  </Link>
                ))}
            </nav>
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
                      {product.brand || (isZh ? product.categoryNameZh : product.categoryNameEn)}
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
            <div className="mt-6 rounded-md border border-dashed border-[#beb9b0] bg-white p-8">
              <div className="text-lg font-semibold">{t.noProducts}</div>
              <p className="mt-2 text-sm leading-7 text-[#524945]">{t.noProductsNote}</p>
              <Link
                href={`/${locale}/inquiry`}
                className="mt-5 inline-flex h-12 items-center rounded-md bg-[#E60013] px-5 text-sm font-bold text-white"
              >
                {t.submitInquiry}
              </Link>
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

import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { listProducts } from "@/lib/db";
import {
  displayName,
  displaySummary,
  fwStrings,
  productsForGroup,
  type DisplayGroupKey
} from "@/lib/framework";
import { getDisplayGroups } from "@/lib/framework-server";
import type { Locale } from "@/lib/site";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 12;

function pageHref(locale: Locale, group: string, page: number) {
  const query = new URLSearchParams();
  if (group !== "all") query.set("group", group);
  if (page > 1) query.set("page", String(page));
  const qs = query.toString();
  return `/${locale}/products${qs ? `?${qs}` : ""}`;
}

/**
 * 分类目录页（目录页高保真稿 2026-12-10 的框架实现）：
 * 横排 6 张分类卡 + 大图产品网格（每页 12 款）+ 分页；点产品进详情页。
 * 分类与款数一律取数据文件运行时算出；“工业安全”为 5 个数据分类合并展示，口径在页底明示；
 * 消防服装 / 灭火设备在数据文件中暂无产品，卡片如实显示 0 款与“产品待提供”。
 * 详情返回恢复原分类 / 页码：详情链接带 from 参数，详情页用它作返回地址。
 */
export default function ProductsPage({
  params,
  searchParams
}: {
  params: { locale: Locale };
  searchParams?: { group?: string; page?: string };
}) {
  const locale = params.locale === "en" ? "en" : "zh";
  const isZh = locale === "zh";
  const t = fwStrings(locale);
  const groups = getDisplayGroups();
  const activeGroup = searchParams?.group || "all";
  const activeGroupDef = groups.find((g) => g.key === activeGroup);
  const page = Math.max(1, Number(searchParams?.page) || 1);

  const allProducts = listProducts().filter((p) => p.status === "PUBLISHED");
  const filtered =
    activeGroup === "all" || !activeGroupDef
      ? allProducts
      : productsForGroup(activeGroupDef.key as DisplayGroupKey, allProducts);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageProducts = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const catalogUrl = pageHref(locale, activeGroup, safePage);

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
              <span className="fw-cat-thumb" style={{ backgroundImage: "url(/site-images/hero-fire-scene.jpg)" }} />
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
              {activeGroupDef
                ? isZh
                  ? activeGroupDef.nameZh
                  : activeGroupDef.nameEn
                : t.allProducts}
            </span>
            <span className="text-sm text-[#7a716d]">
              {t.totalCount(filtered.length)} · {t.perPageNote}
            </span>
          </div>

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
                      <span className="fw-ph">{t.imagePending}</span>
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
                  href={pageHref(locale, activeGroup, n)}
                  aria-current={n === safePage ? "page" : undefined}
                  className={`fw-pager-btn${n === safePage ? " on" : ""}`}
                >
                  {n}
                </Link>
              ))}
            </div>
          ) : null}

          <p className="mt-10 text-xs leading-6 text-[#7a716d]">{t.groupingNote}</p>
        </div>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}

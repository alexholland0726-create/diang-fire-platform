import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import ProductDetailView from "@/components/product-detail-view";
import { getProduct, listProducts } from "@/lib/db";
import {
  DISPLAY_GROUPS,
  configSiblings,
  displayName,
  groupForProduct,
  sameCategoryProducts
} from "@/lib/framework";
import {
  NOINDEX_METADATA,
  pageMetadata,
  productDescription,
  productJsonLd,
  productTitle
} from "@/lib/seo";
import { productSubcategoryKey } from "@/lib/taxonomy";
import type { Locale } from "@/lib/site";

export const dynamic = "force-dynamic";

/** 产品页独立标题/描述：「品牌 型号 · 类别 | 上海帝昂实业」，描述取 summary。 */
export function generateMetadata({
  params
}: {
  params: { locale: Locale; id: string };
}): Metadata {
  const locale = params.locale === "en" ? "en" : "zh";
  const id = Number(params.id);
  const product =
    Number.isInteger(id) && id > 0 ? getProduct(id) : undefined;
  if (!product || product.status !== "PUBLISHED") {
    return NOINDEX_METADATA;
  }
  return pageMetadata({
    locale,
    path: `/products/${product.id}`,
    title: productTitle(product, locale),
    description: productDescription(product, locale),
    image: product.imageUrl || undefined,
    imageAlt: displayName(product, locale)
  });
}

/**
 * 产品详情页（MSA M8 demo 的通用模板）：任一产品都能进；字段顺序与 demo 一致。
 * 返回恢复原分类 / 页码：目录页链接带 from 参数，详情页用它作返回地址；
 * from 非本站目录地址时回落到产品中心。
 */
export default function ProductDetailPage({
  params,
  searchParams
}: {
  params: { locale: Locale; id: string };
  searchParams?: { from?: string };
}) {
  const locale = params.locale === "en" ? "en" : "zh";
  const id = Number(params.id);

  if (!Number.isInteger(id) || id <= 0) {
    notFound();
  }

  const product = getProduct(id);
  if (!product || product.status !== "PUBLISHED") {
    notFound();
  }

  const rawFrom = searchParams?.from || "";
  const backHref =
    rawFrom.startsWith(`/${locale}/products`) && !rawFrom.includes("..")
      ? rawFrom
      : `/${locale}/products`;

  const allProducts = listProducts().filter((p) => p.status === "PUBLISHED");

  // 相关产品：同二级子类优先，不足依次用同大类、同数据分类补齐到 4 款。
  // 服务器/后台产品 subcategoryKey 可能为空（靠 id 映射或大类兜底），
  // 配置选项里已展示的同款优先让位，避免同一产品在页面出现两次。
  const siblings = configSiblings(product, allProducts);
  const siblingIds = new Set(siblings.map((s) => s.id));
  const subKey = productSubcategoryKey(product);
  const groupKey = groupForProduct(product)?.key;
  const byId = (a: (typeof allProducts)[number], b: (typeof allProducts)[number]) => a.id - b.id;
  const tiers = [
    subKey
      ? allProducts.filter((p) => p.id !== product.id && productSubcategoryKey(p) === subKey)
      : [],
    groupKey
      ? allProducts.filter((p) => p.id !== product.id && groupForProduct(p)?.key === groupKey)
      : [],
    sameCategoryProducts(product, allProducts, allProducts.length)
  ];
  const picked = new Map<number, (typeof allProducts)[number]>();
  for (const tier of tiers) {
    for (const candidate of [...tier].sort(byId)) {
      if (picked.size >= 4) break;
      if (!siblingIds.has(candidate.id)) picked.set(candidate.id, candidate);
    }
    if (picked.size >= 4) break;
  }
  if (picked.size < 4) {
    for (const tier of tiers) {
      for (const candidate of [...tier].sort(byId)) {
        if (picked.size >= 4) break;
        picked.set(candidate.id, candidate);
      }
      if (picked.size >= 4) break;
    }
  }
  const sameSeries = Array.from(picked.values()).slice(0, 4);

  return (
    <>
      <JsonLd data={productJsonLd(product, locale)} />
      <SiteHeader locale={locale} variant="site" light />
      <div className="bg-[#f2efea] pb-16 pt-[76px] text-[#241f21]">
        <div className="mx-auto max-w-7xl">
          <ProductDetailView
            locale={locale}
            product={product}
            siblings={siblings}
            sameSeries={sameSeries}
            backHref={backHref}
            groups={DISPLAY_GROUPS}
          />
        </div>
      </div>
      <SiteFooter locale={locale} />
    </>
  );
}

// da-fire SEO 共享层（2026-12-22，依据 SEO 自查报告修复顺序 1/3/4/5）。
// 只用仓库已有真实数据：公司字段来自 lib/site.ts 与页脚，产品字段来自数据记录。
// 询价制不变：结构化数据不写价格 / offer / 评分。

import type { Metadata } from "next";
import type { ProductRecord } from "@/lib/db";
import { displayBrand, displayName, displaySummary, groupForProduct } from "@/lib/framework";
import { site, type Locale } from "@/lib/site";

// canonical / OG / sitemap 的绝对地址基准。正式域名见 DESIGN.md 与登录路由默认值；
// NEXT_PUBLIC_SITE_URL 若指向正式域名则优先，localhost（.env.example 默认）不采用，
// 避免把本地地址写进 canonical。
const envSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
export const SITE_URL =
  envSiteUrl && !/localhost|127\.0\.0\.1/.test(envSiteUrl)
    ? envSiteUrl
    : "https://www.da-fire.com";

/** 首页首屏真实照片，作全站默认分享图。 */
export const DEFAULT_OG_IMAGE = "/site-images/hero-msa-night.jpg";

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/** 标题后缀的公司短名（中文按自查报告口径「| 上海帝昂实业」）。 */
export function companyShortName(locale: Locale): string {
  return locale === "en" ? "Shanghai Di'ang Industrial" : "上海帝昂实业";
}

function localizedUrl(locale: Locale, path: string, query?: string): string {
  const base = absoluteUrl(`/${locale}${path}`);
  return query ? `${base}?${query}` : base;
}

export type PageMetadataInput = {
  locale: Locale;
  /** 不含语言段的路径，首页传 ""，其余如 "/products/77"。 */
  path: string;
  /** canonical 需保留的 query（不含 ?），如分类页 group/sub/page。 */
  query?: string;
  title: string;
  description: string;
  image?: string;
  imageAlt?: string;
};

/**
 * 每页独立 title/description + canonical + hreflang（zh/en 互指，x-default 指中文）
 * + Open Graph / Twitter 卡。图一律用站内已有真实照片或产品图。
 */
export function pageMetadata(input: PageMetadataInput): Metadata {
  const { locale, path, query, title, description } = input;
  const canonical = localizedUrl(locale, path, query);
  const image = absoluteUrl(input.image || DEFAULT_OG_IMAGE);
  const imageAlt = input.imageAlt || title;
  const isZh = locale === "zh";

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        "zh-CN": localizedUrl("zh", path, query),
        en: localizedUrl("en", path, query),
        "x-default": localizedUrl("zh", path, query)
      }
    },
    openGraph: {
      type: "website",
      locale: isZh ? "zh_CN" : "en_US",
      alternateLocale: isZh ? ["en_US"] : ["zh_CN"],
      url: canonical,
      siteName: isZh ? site.nameZh : site.nameEn,
      title,
      description,
      images: [{ url: image, alt: imageAlt }]
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image]
    }
  };
}

/** 后台 / 客户中心 / 询价表单页：不进索引（robots.txt 另行 disallow admin/portal/api）。 */
export const NOINDEX_METADATA: Metadata = {
  robots: { index: false, follow: false }
};

/** 描述截断到搜索结果可展示长度，避免超长 summary 被机器截得难看。 */
export function truncateDescription(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}

/**
 * Organization 结构化数据：字段只取 lib/site.ts 与页脚已有内容
 * （公司名、电话、邮箱、地址、ICP 备案号），无真实社媒账号故不写 sameAs。
 */
export function organizationJsonLd(locale: Locale) {
  const isZh = locale === "zh";
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: isZh ? site.nameZh : site.nameEn,
    alternateName: isZh ? site.nameEn : site.nameZh,
    url: localizedUrl(locale, ""),
    logo: absoluteUrl("/brand/da-logo-3d.png"),
    image: absoluteUrl(DEFAULT_OG_IMAGE),
    email: site.email,
    telephone: site.phone,
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: site.mobile,
        email: site.email,
        contactType: "sales",
        availableLanguage: ["zh-CN", "en"]
      }
    ],
    address: {
      "@type": "PostalAddress",
      streetAddress: isZh ? site.addressZh : site.addressEn,
      addressLocality: isZh ? "上海" : "Shanghai",
      addressCountry: "CN"
    },
    identifier: {
      "@type": "PropertyValue",
      name: "ICP备案号",
      value: "沪ICP备2026014871号"
    }
  };
}

/** 产品所属展示大类名（无大类时回落数据分类名），标题与结构化数据共用。 */
export function productCategoryName(product: ProductRecord, locale: Locale): string {
  const group = groupForProduct(product);
  if (group) return locale === "en" ? group.nameEn : group.nameZh;
  return locale === "en" ? product.categoryNameEn : product.categoryNameZh;
}

/** 产品页标题：「品牌 型号/名称 · 类别 | 上海帝昂实业」（名称已含品牌时不重复）。 */
export function productTitle(product: ProductRecord, locale: Locale): string {
  const name = displayName(product, locale).trim();
  const brand = displayBrand(product, locale);
  // 品牌常为「MSA 梅思安」式中英并写、名称以其中一段开头（如「MSA M8-1800」），
  // 任一段已在名称开头出现就不再拼品牌，避免「MSA 梅思安 MSA M8-1800」式重复。
  const brandParts = brand ? brand.split(/\s+/).filter((part) => part.length >= 2) : [];
  const nameLower = name.toLowerCase();
  const brandAlreadyInName =
    !!brand &&
    (nameLower.startsWith(brand.toLowerCase()) ||
      brandParts.some((part) => nameLower.startsWith(part.toLowerCase())));
  const head = brand && !brandAlreadyInName ? `${brand} ${name}` : name;
  const category = productCategoryName(product, locale);
  const middle = category ? `${head} · ${category}` : head;
  return `${middle} | ${companyShortName(locale)}`;
}

/** 产品页描述：优先 summary，缺失时用品牌/类别拼一句询价说明，不编参数。 */
export function productDescription(product: ProductRecord, locale: Locale): string {
  const summary = displaySummary(product, locale)?.trim();
  if (summary) return truncateDescription(summary);
  const name = displayName(product, locale);
  const category = productCategoryName(product, locale);
  return locale === "en"
    ? `${name}${category ? ` (${category})` : ""}. Quote-based pricing — contact sales for selection, lead time and pricing.`
    : `${name}${category ? `（${category}）` : ""}，询价制，选型、货期与报价请联系销售。`;
}

/**
 * Product 结构化数据：品牌/型号(sku)/分类/图/描述，全部来自产品记录。
 * 询价制：不写 offers、价格与评分。
 */
export function productJsonLd(product: ProductRecord, locale: Locale) {
  const images = (product.images?.length ? product.images : [product.imageUrl])
    .filter(Boolean)
    .map((src) => absoluteUrl(src));
  const summary = displaySummary(product, locale)?.trim();

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: displayName(product, locale),
    ...(summary ? { description: summary } : {}),
    url: localizedUrl(locale, `/products/${product.id}`),
    ...(images.length ? { image: images } : {}),
    ...(displayBrand(product, locale)
      ? { brand: { "@type": "Brand", name: displayBrand(product, locale) } }
      : {}),
    ...(product.sku ? { sku: product.sku } : {}),
    category: productCategoryName(product, locale),
    inLanguage: locale === "en" ? "en" : "zh-CN"
  };
}

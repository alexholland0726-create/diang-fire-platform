"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { InquiryForm } from "@/components/inquiry-form";
import {
  displayBrand,
  displayName,
  displaySourceDocument,
  displaySummary,
  fwStrings,
  groupForProduct,
  parseSpecs,
  specValue,
  type DisplayGroup
} from "@/lib/framework";
import { productSubcategoryKey, subcategoryDef } from "@/lib/taxonomy";
import { applicableScenario } from "@/lib/scenarios";
import type { ProductRecord } from "@/lib/db";
import type { Locale } from "@/lib/site";

type DetailProduct = ProductRecord;

type ProductDetailViewProps = {
  locale: Locale;
  product: DetailProduct;
  /** 同品牌 + 同子类的其他产品（配置选项）。 */
  siblings: DetailProduct[];
  /** 同数据分类的其他产品（同系列）。 */
  sameSeries: DetailProduct[];
  backHref: string;
  groups: DisplayGroup[];
};

/**
 * 产品详情页通用模板（按 MSA M8 demo 的字段顺序）：
 * 返回 + 分类标签 → 大图 + 大名 + 场景句 + 询价 → 参数表 → 配置选项 → 材料特点 →
 * 资料下载 → 同系列 → 询价表单。
 * 配置点选后同步“已选配置”与询价单。缺失的数据直接不显示，不留占位标签；
 * 样本目录与证书资料在询价区一行提示联系销售索取。
 * 图片一律固定 4:3 框 + object-contain 白底完整显示，方形产品图不裁切。
 */
export default function ProductDetailView({
  locale,
  product,
  siblings,
  sameSeries,
  backHref,
  groups
}: ProductDetailViewProps) {
  const t = fwStrings(locale);
  const isZh = locale === "zh";
  const name = displayName(product, locale);
  const summary = displaySummary(product, locale);
  const brand = displayBrand(product, locale);
  const sourceDocument = displaySourceDocument(product, locale);
  // 一级大类 + 二级子类（受控词表）；词表没有时回落到数据分类名/自由文本子类。
  const group = groupForProduct(product);
  const subDef = subcategoryDef(productSubcategoryKey(product));
  const categoryName = group
    ? isZh
      ? group.nameZh
      : group.nameEn
    : isZh
      ? product.categoryNameZh
      : product.categoryNameEn;
  const subcategoryName = subDef
    ? isZh
      ? subDef.nameZh
      : subDef.nameEn
    : isZh
      ? product.subcategoryZh
      : product.subcategoryEn;

  const gallery = useMemo(
    () => Array.from(new Set([product.imageUrl, ...(product.images || [])].filter(Boolean))),
    [product]
  );
  const [mainImage, setMainImage] = useState(gallery[0] ?? "");

  // 配置选择：默认当前产品；点选同品牌同子类产品后同步询价单（InquiryForm 用 key 重挂载刷新预填）。
  const [selectedId, setSelectedId] = useState<number>(product.id);
  const selectedName =
    selectedId === product.id
      ? name
      : displayName(siblings.find((s) => s.id === selectedId) ?? product, locale);
  const inquiryMessage = `${locale === "zh" ? "产品" : "Product"}：${name}${
    product.sku ? `（${product.sku}）` : ""
  }\n${t.selectedConfig}：${selectedName}`;

  // 参数行里没有实际内容的（空值或占位话）不显示。
  const specsText = locale === "en" && product.specsEn ? product.specsEn : product.specs;
  const specs = parseSpecs(specsText).filter(
    (row) => row.value && !row.value.startsWith("待提供")
  );
  const configLine = specValue(specsText, locale === "en" ? "Configuration" : "配置");
  const materialLine =
    specValue(specsText, locale === "en" ? "Material" : "材料") ||
    specValue(specsText, "材质");
  const configChips = configLine
    ? configLine
        .split(/[、，,]/)
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  // clip-path 擦除入场 + stagger 级联（token 动效；IntersectionObserver 触发）。
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    document.querySelectorAll(".reveal, .stagger").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <main>
      {/* 1. 返回 + 分类标签 */}
      <div className="g-row fw-crumb">
        <div className="fw-back">
          <Link href={backHref}>{t.backToCatalog}</Link>
        </div>
        <div className="fw-tags">
          {group ? (
            <Link className="fw-tag-cat" href={`/${locale}/products?group=${group.key}`}>
              {categoryName}
            </Link>
          ) : (
            <span className="fw-tag-cat">{categoryName}</span>
          )}
          {subcategoryName ? (
            group && subDef ? (
              <Link
                className="fw-tag-sub"
                href={`/${locale}/products?group=${group.key}&sub=${subDef.key}`}
              >
                {subcategoryName}
              </Link>
            ) : (
              <span className="fw-tag-sub">{subcategoryName}</span>
            )
          ) : null}
        </div>
      </div>

      {/* 2/3. 产品主区 */}
      <section className="g-row fw-hero">
        <div className="fw-media-col">
          {gallery.length ? (
            <>
              <div className="fw-media-main reveal">
                {mainImage.startsWith("/") ? (
                  <Image
                    src={mainImage}
                    alt={name}
                    fill
                    quality={90}
                    sizes="(max-width: 768px) 100vw, 720px"
                    priority
                  />
                ) : (
                  // External image URLs are not in next.config remotePatterns;
                  // serve them as-is instead of breaking the page.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={mainImage} alt={name} />
                )}
              </div>
              {gallery.length > 1 ? (
                <div className="fw-thumbs">
                  {gallery.map((img) => (
                    <button
                      key={img}
                      type="button"
                      className={img === mainImage ? "active" : ""}
                      onClick={() => setMainImage(img)}
                      aria-label={img}
                    >
                      <img src={img} alt="" />
                    </button>
                  ))}
                </div>
              ) : null}
            </>
          ) : (
            <div className="fw-media-ph" aria-hidden="true" />
          )}
        </div>

        <div className="fw-info-col stagger">
          <p className="label fw-brandline">
            {brand}
            {brand ? " · " : ""}
            {categoryName}
          </p>
          <h1 className="t-2">{name}</h1>
          {summary ? (
            <p className="fw-scene">
              <b>{locale === "zh" ? "这是什么：" : "What it is: "}</b>
              {summary}
            </p>
          ) : null}
          <div className="fw-cta-row">
            <a className="fw-btn-cta" href="#fw-inquiry">
              {t.submitInquiry} →
            </a>
            <span className="fw-price-note">{t.inquiryNote}</span>
          </div>
          <dl className="fw-quick">
            <div>
              <dt>{t.selectedConfig}</dt>
              <dd>{selectedName}</dd>
            </div>
            {brand ? (
              <div>
                <dt>{t.brand}</dt>
                <dd>{brand}</dd>
              </div>
            ) : null}
            {categoryName ? (
              <div>
                <dt>{t.category}</dt>
                <dd>{categoryName}</dd>
              </div>
            ) : null}
            {product.sku ? (
              <div>
                <dt>{t.sku}</dt>
                <dd>{product.sku}</dd>
              </div>
            ) : null}
          </dl>
          <p className="fw-contact-mini">
            {t.contactSales}：
            <a href="tel:02158073572">021-58073572</a>　<a href="tel:13062878007">13062878007</a>　
            <a href="mailto:sales@da-fire.com">sales@da-fire.com</a>
          </p>
        </div>
      </section>

      {/* 4. 参数表 */}
      <section className="g-row fw-section">
        <div className="g-full">
          <p className="label fw-sec-label">{locale === "zh" ? "规格参数 · Specifications" : "Specifications"}</p>
          <h2 className="t-3">{t.specsTitle}</h2>
          <table className="fw-spec-table">
            <tbody>
              {brand ? (
                <tr>
                  <th>{t.brand}</th>
                  <td>{brand}</td>
                </tr>
              ) : null}
              {product.sku ? (
                <tr>
                  <th>{t.model}</th>
                  <td>{product.sku}</td>
                </tr>
              ) : null}
              {subcategoryName ? (
                <tr>
                  <th>{t.subcategory}</th>
                  <td>{subcategoryName}</td>
                </tr>
              ) : null}
              <tr>
                <th>{t.applicableScenario}</th>
                <td>{applicableScenario(product, locale)}</td>
              </tr>
              {specs.map((row, i) => (
                <tr key={`${row.key}-${i}`}>
                  <th>{row.key || (locale === "zh" ? "说明" : "Note")}</th>
                  <td>{row.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {sourceDocument ? (
            <p className="mt-3 text-sm text-[#7a716d]">
              {locale === "zh" ? "参数来源：" : "Specification source: "}
              {sourceDocument}
            </p>
          ) : null}
        </div>
      </section>

      {/* 5. 配置选项 */}
      {siblings.length > 0 ? (
        <section className="g-row fw-section">
          <div className="g-full">
            <p className="label fw-sec-label">{locale === "zh" ? "配置选项 · Configurations" : "Configurations"}</p>
            <h2 className="t-3">{t.configsTitle}</h2>
            <p className="fw-lede t-8">
              {locale === "zh"
                ? "同品牌同子类的其他配置，点选后上方“已选配置”与下方询价单同步更新。"
                : "Other configurations of the same brand and subcategory. Selection syncs to the inquiry form below."}
            </p>
            <div className="fw-configs">
              <div
                role="button"
                tabIndex={0}
                className={`fw-config${selectedId === product.id ? " selected" : ""}`}
                onClick={() => setSelectedId(product.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") setSelectedId(product.id);
                }}
              >
                <span className="fw-cfg-body">
                  <span className="fw-picked" />
                  <h3>
                    {name}
                    {selectedId === product.id ? ` · ${t.currentConfig}` : ""}
                  </h3>
                  <p>{summary}</p>
                  {product.sku ? <span className="fw-pn">{product.sku}</span> : null}
                </span>
              </div>
              {siblings.map((sib) => (
                <div
                  key={sib.id}
                  role="button"
                  tabIndex={0}
                  className={`fw-config${selectedId === sib.id ? " selected" : ""}`}
                  onClick={() => setSelectedId(sib.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") setSelectedId(sib.id);
                  }}
                >
                  <span className="fw-cfg-body">
                    <span className="fw-picked" />
                    <h3>
                      {displayName(sib, locale)}
                      {selectedId === sib.id ? ` · ${t.currentConfig}` : ""}
                    </h3>
                    <p>{displaySummary(sib, locale)}</p>
                    {sib.sku ? <span className="fw-pn">{sib.sku}</span> : null}
                    <Link
                      className="fw-cfg-link"
                      href={`/${locale}/products/${sib.id}?from=${encodeURIComponent(backHref)}`}
                    >
                      {t.viewConfig}
                    </Link>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 6. 材料与特点（有真实内容才显示） */}
      {materialLine || configChips.length ? (
        <section className="g-row fw-section">
          <div className="g-full">
            <p className="label fw-sec-label">{locale === "zh" ? "材料与特点 · Materials" : "Materials"}</p>
            <h2 className="t-3">{t.materialsTitle}</h2>
            <div className="fw-kv">
              {materialLine ? (
                <div className="fw-kv-card">
                  <h3>{locale === "zh" ? "材料" : "Materials"}</h3>
                  <ul>
                    <li>{materialLine}</li>
                  </ul>
                </div>
              ) : null}
              {configChips.length ? (
                <div className="fw-kv-card">
                  <h3>{locale === "zh" ? "配置特点" : "Features"}</h3>
                  <div className="fw-chips">
                    {configChips.map((chip) => (
                      <span key={chip} className="fw-chip">
                        {chip}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {/* 7. 同系列 */}
      {sameSeries.length > 0 ? (
        <section className="g-row fw-section">
          <div className="g-full">
            <p className="label fw-sec-label">
              {t.relatedProducts} · {categoryName}
            </p>
            <h2 className="t-3">{t.relatedProducts}</h2>
            <div className="fw-same-grid">
              {sameSeries.map((item) => (
                <article key={item.id} className="fw-same-card">
                  <Link
                    className="fw-sc-img"
                    href={`/${locale}/products/${item.id}?from=${encodeURIComponent(backHref)}`}
                  >
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={displayName(item, locale)} />
                    ) : (
                      <span className="fw-ph" aria-hidden="true" />
                    )}
                  </Link>
                  <div className="fw-sc-body">
                    <span className="fw-sc-brand">{displayBrand(item, locale)}</span>
                    <h3>{displayName(item, locale)}</h3>
                    <p>{displaySummary(item, locale)}</p>
                    <Link
                      className="fw-sc-link"
                      href={`/${locale}/products/${item.id}?from=${encodeURIComponent(backHref)}`}
                    >
                      {t.detail}
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 7b. 返回目录入口：看完相关产品不走死胡同 */}
      <div className="g-row fw-return-row">
        <Link
          className="fw-return-link"
          href={
            group
              ? `/${locale}/products?group=${group.key}${subDef ? `&sub=${subDef.key}` : ""}`
              : backHref
          }
        >
          {t.backToCategory}
        </Link>
        <Link className="fw-return-link" href={`/${locale}/products`}>
          {t.browseAll}
        </Link>
      </div>

      {/* 8. 询价区（接入现有 POST /api/inquiries；询价成功提示措辞待 Alex 确认，沿用现有表单文案） */}
      <section className="g-row fw-section" id="fw-inquiry">
        <div className="g-full">
          <p className="label fw-sec-label">{locale === "zh" ? "提交采购需求 · Inquiry" : "Inquiry"}</p>
          <h2 className="t-3">{t.inquiryTitle}</h2>
          <p className="fw-lede t-8">{t.inquiryLede}</p>
          <p className="fw-dl-note">
            {t.materialsRequest}：
            <a href="tel:02158073572">021-58073572</a>　<a href="mailto:sales@da-fire.com">sales@da-fire.com</a>
          </p>
          <div className="fw-inquiry-box">
            <p className="fw-inquiry-prod">
              {locale === "zh" ? "产品：" : "Product: "}
              <b>{name}</b>
              <br />
              {t.selectedConfig}：<b>{selectedName}</b>
            </p>
            <InquiryForm
              key={`${product.id}-${selectedId}`}
              isZh={isZh}
              categories={groups.map((g) => ({
                zh: g.nameZh,
                en: g.nameEn
              }))}
              initialCategory={categoryName}
              initialMessage={inquiryMessage}
            />
          </div>
        </div>
      </section>
    </main>
  );
}

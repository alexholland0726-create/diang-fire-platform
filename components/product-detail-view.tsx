"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { InquiryForm } from "@/components/inquiry-form";
import {
  displayName,
  displaySummary,
  fwStrings,
  isCatalogCropImage,
  parseSpecs,
  specValue,
  type DisplayGroup
} from "@/lib/framework";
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
 * 配置点选后同步“已选配置”与询价单；资料下载真实文件未到，一律禁用态“待提供”。
 * 图片一律固定 4:3 框 + object-cover，不同尺寸原图不再撑乱版式。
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
  const categoryName = isZh ? product.categoryNameZh : product.categoryNameEn;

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

  const specs = parseSpecs(product.specs);
  const configLine = specValue(product.specs, "配置");
  const materialLine = specValue(product.specs, "材料") || specValue(product.specs, "材质");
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
          <span className="fw-tag-cat">{categoryName}</span>
          {product.subcategoryZh ? (
            <span className="fw-tag-sub">{isZh ? product.subcategoryZh : product.subcategoryEn}</span>
          ) : null}
        </div>
      </div>

      {/* 2/3. 产品主区 */}
      <section className="g-row fw-hero">
        <div className="fw-media-col">
          {gallery.length ? (
            <>
              <div className="fw-media-main reveal">
                <img src={mainImage} alt={name} />
                {isCatalogCropImage(mainImage) ? (
                  <span className="fw-cap">
                    {locale === "zh"
                      ? "图片：品牌样本目录页裁图 · 单品高清实拍图待提供"
                      : "Catalog page crop · studio photo to be provided"}
                  </span>
                ) : null}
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
              {gallery.some((img) => isCatalogCropImage(img)) ? (
                <p className="fw-img-note">
                  {locale === "zh"
                    ? "主图为品牌样本目录页裁图。单品高清实拍图待提供；正式版以品牌方提供的实拍图为准。"
                    : "Main image is a brand catalog page crop. Studio photos to be provided."}
                </p>
              ) : null}
            </>
          ) : (
            <div className="fw-media-ph">
              <span>{t.imagePending}</span>
            </div>
          )}
        </div>

        <div className="fw-info-col stagger">
          <p className="label fw-brandline">
            {product.brand}
            {product.brand ? " · " : ""}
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
            <div>
              <dt>{t.brand}</dt>
              <dd>{product.brand || t.pending}</dd>
            </div>
            <div>
              <dt>{t.category}</dt>
              <dd>{categoryName}</dd>
            </div>
            <div>
              <dt>{t.sku}</dt>
              <dd>{product.sku || t.pending}</dd>
            </div>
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
          <p className="fw-lede t-8">{t.specsNote}</p>
          <table className="fw-spec-table">
            <tbody>
              <tr>
                <th>{t.brand}</th>
                <td>{product.brand || t.pending}</td>
              </tr>
              <tr>
                <th>{t.model}</th>
                <td>{product.sku || t.pending}</td>
              </tr>
              <tr>
                <th>{t.subcategory}</th>
                <td>{isZh ? product.subcategoryZh || t.pending : product.subcategoryEn || t.pending}</td>
              </tr>
              {specs.map((row, i) => (
                <tr key={`${row.key}-${i}`}>
                  <th>{row.key || (locale === "zh" ? "说明" : "Note")}</th>
                  <td>{row.value}</td>
                </tr>
              ))}
              <tr>
                <th>{t.dimensionsWeight}</th>
                <td>
                  <span className="fw-todo-tag">{t.pending}</span>{" "}
                  <span className="fw-todo-text">{t.pendingNote}</span>
                </td>
              </tr>
              <tr>
                <th>{t.certifications}</th>
                <td>
                  <span className="fw-todo-tag">{t.pending}</span>{" "}
                  <span className="fw-todo-text">{t.pendingNote}</span>
                </td>
              </tr>
            </tbody>
          </table>
          {product.sourceDocument ? (
            <p className="fw-spec-source">
              {t.source}：{product.sourceDocument}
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

      {/* 6. 材料与特点 */}
      <section className="g-row fw-section">
        <div className="g-full">
          <p className="label fw-sec-label">{locale === "zh" ? "材料与特点 · Materials" : "Materials"}</p>
          <h2 className="t-3">{t.materialsTitle}</h2>
          <p className="fw-lede t-8">{t.materialsNote}</p>
          <div className="fw-kv">
            <div className="fw-kv-card">
              <h3>{locale === "zh" ? "材料" : "Materials"}</h3>
              {materialLine ? (
                <ul>
                  <li>{materialLine}</li>
                </ul>
              ) : (
                <p>
                  <span className="fw-todo-tag">{t.pending}</span>{" "}
                  <span className="fw-todo-text">{t.pendingNote}</span>
                </p>
              )}
            </div>
            <div className="fw-kv-card">
              <h3>{locale === "zh" ? "配置特点" : "Features"}</h3>
              {configChips.length ? (
                <div className="fw-chips">
                  {configChips.map((chip) => (
                    <span key={chip} className="fw-chip">
                      {chip}
                    </span>
                  ))}
                </div>
              ) : (
                <p>
                  <span className="fw-todo-tag">{t.pending}</span>{" "}
                  <span className="fw-todo-text">{t.advantagesPending}</span>
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 7. 资料下载 */}
      <section className="g-row fw-section">
        <div className="g-full">
          <p className="label fw-sec-label">{locale === "zh" ? "资料下载 · Downloads" : "Downloads"}</p>
          <h2 className="t-3">{t.downloadsTitle}</h2>
          <p className="fw-lede t-8">{t.downloadsNote}</p>
          <div className="fw-dl-list">
            <div className="fw-dl-item">
              <div className="fw-dl-name">
                <b>{t.catalogPdf}</b>
                <span>{locale === "zh" ? "品牌样本 · 含配置与型号清单" : "Brand sample · configurations and models"}</span>
              </div>
              <span className="fw-todo-tag">{t.pending}</span>
              <button type="button" className="fw-btn-dl" disabled>
                {t.downloadPdf}
              </button>
            </div>
            <div className="fw-dl-item">
              <div className="fw-dl-name">
                <b>{t.certificates}</b>
                <span>{locale === "zh" ? "产品认证与检测证书" : "Certifications and test reports"}</span>
              </div>
              <span className="fw-todo-tag">{t.pending}</span>
              <button type="button" className="fw-btn-dl" disabled>
                {t.requestCert}
              </button>
            </div>
            <div className="fw-dl-item">
              <div className="fw-dl-name">
                <b>{t.techSheet}</b>
                <span>{locale === "zh" ? "含尺寸、重量与认证标准" : "Dimensions, weight and certifications"}</span>
              </div>
              <span className="fw-todo-tag">{t.pending}</span>
              <button type="button" className="fw-btn-dl" disabled>
                {t.downloadPdf}
              </button>
            </div>
          </div>
          <p className="fw-dl-note">
            {locale === "zh" ? "文件到位后，此处改为真实下载链接。急需资料可直接联系销售索取：" : "Real download links will appear once files arrive. For urgent documents contact sales: "}
            <a href="tel:02158073572">021-58073572</a>　<a href="mailto:sales@da-fire.com">sales@da-fire.com</a>
          </p>
        </div>
      </section>

      {/* 8. 同系列 */}
      {sameSeries.length > 0 ? (
        <section className="g-row fw-section">
          <div className="g-full">
            <p className="label fw-sec-label">
              {t.sameSeries} · {categoryName}
            </p>
            <h2 className="t-3">
              {locale === "zh" ? "同分类其他产品" : "More in this category"}
            </h2>
            <p className="fw-lede t-8">{t.sameSeriesNote}</p>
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
                      <span className="fw-ph">{t.imagePending}</span>
                    )}
                  </Link>
                  <div className="fw-sc-body">
                    <span className="fw-sc-brand">{item.brand}</span>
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

      {/* 9. 询价区（接入现有 POST /api/inquiries；询价成功提示措辞待 Alex 确认，沿用现有表单文案） */}
      <section className="g-row fw-section" id="fw-inquiry">
        <div className="g-full">
          <p className="label fw-sec-label">{locale === "zh" ? "提交采购需求 · Inquiry" : "Inquiry"}</p>
          <h2 className="t-3">{t.inquiryTitle}</h2>
          <p className="fw-lede t-8">{t.inquiryLede}</p>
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

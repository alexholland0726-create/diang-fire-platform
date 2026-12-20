// da-fire 新版整站框架（muse/site-framework-v1）共享层。
// 本文件只含客户端安全的纯函数与常量，不读文件、不引 node 模块，
// 可被客户端组件 import。需要读数据文件的 helpers 在 lib/framework-server.ts。
// 规则：
// - 分类与产品一律以数据文件为唯一来源；款数在运行时算出，不抄高保真稿里的数。
// - 展示分组沿用目录页高保真稿的 6 个展示分类（消防应急装备 / 呼吸防护 / 消防服装 /
//   灭火设备 / 气体检测 / 工业安全）。分组按数据分类的中文名匹配，名称到 id 的解析在
//   服务端（lib/framework-server.ts）完成，这样本地与服务器数据编号不同也不受影响。
// - 不编造：缺失的数据前台直接不显示，不留占位标签或内部说明文字。

import type { ProductRecord } from "@/lib/db";
import type { Locale } from "@/lib/site";

export type DisplayGroupKey = "fire" | "resp" | "wear" | "ext" | "gas" | "ind";

export type DisplayGroup = {
  key: DisplayGroupKey;
  nameZh: string;
  nameEn: string;
  /** 归入该展示分类的数据分类中文名（服务端按名解析为 id）。 */
  categoryNamesZh: string[];
  /** 分类卡配图（站内实拍图）。 */
  thumb: string;
  /** 章节 chips：消防应急装备为核对过的型号；其余为子类 / 分类标签。 */
  chipsZh: string[];
  chipsEn: string[];
};

export const DISPLAY_GROUPS: DisplayGroup[] = [
  {
    key: "fire",
    nameZh: "消防应急装备",
    nameEn: "Fire and Emergency Equipment",
    categoryNamesZh: ["消防应急装备", "消防救援装备"],
    thumb: "/site-images/respiratory-scba-cylinder.jpg",
    chipsZh: ["M8-1800", "M8-2800", "iPak20", "T8500", "T8000", "C900"],
    chipsEn: ["M8-1800", "M8-2800", "iPak20", "T8500", "T8000", "C900"]
  },
  {
    key: "resp",
    nameZh: "呼吸防护",
    nameEn: "Respiratory Protection",
    categoryNamesZh: ["呼吸防护"],
    thumb: "/site-images/industrial-respirator-team.jpg",
    chipsZh: ["随弃式口罩", "半面罩", "全面罩", "动力送风", "滤毒盒 / 滤棉"],
    chipsEn: ["Disposable", "Half mask", "Full face", "Powered air", "Filters"]
  },
  {
    key: "wear",
    nameZh: "消防服装",
    nameEn: "Fire Protective Clothing",
    categoryNamesZh: ["消防服装"],
    thumb: "/site-images/firewear-firefighter-portrait.jpg",
    chipsZh: ["灭火防护服", "抢险救援服", "消防靴", "消防手套"],
    chipsEn: ["Firefighting suits", "Rescue suits", "Fire boots", "Fire gloves"]
  },
  {
    key: "ext",
    nameZh: "灭火设备",
    nameEn: "Fire Extinguishing Equipment",
    categoryNamesZh: ["灭火设备"],
    thumb: "/site-images/extinguishing-water-foam.jpg",
    chipsZh: ["水基灭火器", "干粉灭火器", "二氧化碳灭火器", "专用灭火装置"],
    chipsEn: ["Water-based", "Dry powder", "CO2", "Special systems"]
  },
  {
    key: "gas",
    nameZh: "气体检测",
    nameEn: "Gas Detection",
    categoryNamesZh: ["气体检测"],
    thumb: "/site-images/equipment-supply-compartments.jpg",
    chipsZh: ["气体探测器", "火焰探测器", "红外探测"],
    chipsEn: ["Gas detectors", "Flame detectors", "Infrared"]
  },
  {
    key: "ind",
    nameZh: "工业安全",
    nameEn: "Industrial Safety",
    categoryNamesZh: ["眼面防护", "听力防护", "手部防护", "坠落防护", "工业安全", "工业安全综合"],
    thumb: "/site-images/fire-truck-equipment-shelves.jpg",
    chipsZh: ["安全帽", "安全鞋", "坠落防护", "气体检测", "洗消设备"],
    chipsEn: ["Helmets", "Safety shoes", "Fall protection", "Gas detection", "Decon"]
  }
];

/** 服务端解析后的展示分类：带数据分类 id 与运行时款数。 */
export type DisplayGroupWithCount = DisplayGroup & { count: number; categoryIds: number[] };

export function productsForGroup(
  group: Pick<DisplayGroupWithCount, "categoryIds">,
  products: ProductRecord[]
): ProductRecord[] {
  return products.filter((p) => group.categoryIds.includes(p.categoryId));
}

/** 把 specs 文本按行拆成 [键, 值]；没有冒号的行整行作值。 */
export function parseSpecs(specs: string): Array<{ key: string; value: string }> {
  return specs
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const idx = line.search(/[：:]/);
      if (idx <= 0) return { key: "", value: line };
      return { key: line.slice(0, idx).trim(), value: line.slice(idx + 1).trim() };
    });
}

/** 在 specs 行里找以给定前缀开头的行，返回其值。 */
export function specValue(specs: string, prefix: string): string {
  const row = parseSpecs(specs).find((r) => r.key.startsWith(prefix));
  return row ? row.value : "";
}

/** 同品牌 + 同子类的其他产品（详情页“配置选项”用；MSA M8 的 4 个 PN 配置即由此得出）。 */
export function configSiblings(product: ProductRecord, products: ProductRecord[]): ProductRecord[] {
  if (!product.subcategoryZh) return [];
  return products
    .filter(
      (p) =>
        p.id !== product.id &&
        p.status === "PUBLISHED" &&
        p.brand === product.brand &&
        p.subcategoryZh === product.subcategoryZh
    )
    .sort((a, b) => a.id - b.id);
}

/** 同数据分类的其他产品（详情页“同系列”用）。 */
export function sameCategoryProducts(
  product: ProductRecord,
  products: ProductRecord[],
  limit = 4
): ProductRecord[] {
  return products
    .filter((p) => p.id !== product.id && p.status === "PUBLISHED" && p.categoryId === product.categoryId)
    .sort((a, b) => a.id - b.id)
    .slice(0, limit);
}

// ---------------------------------------------------------------------------
// 框架页面的少量界面文案（中 / 英）。只写客户可见文案；缺失内容不显示，不留占位话。
// ---------------------------------------------------------------------------

export const FW_STRINGS = {
  zh: {
    home: "首页",
    products: "产品中心",
    viewAll: "查看全部 →",
    submitInquiry: "提交采购需求",
    viewSeries: "查看产品系列 ↓",
    heroTitle: "消防救援装备解决方案供应商",
    heroLead: "从选型到交付，一站式消防救援装备服务。",
    scenariosKicker: "按场景找 · SCENARIOS",
    scenariosTitle: "先定场景，再配清单",
    scenariosSub: "不知道型号没关系，先说作业场景，点进去是对应分类的产品目录。",
    scenarioGo: "查看该场景装备 →",
    catalogTitle: "产品中心",
    catalogLede: "消防救援装备与工业安全防护产品，按分类浏览、按型号询价。站内不标价，价格与交期以销售报价为准；证书资料可向销售索取。",
    allProducts: "全部产品",
    totalCount: (n: number) => `共 ${n} 款`,
    perPageNote: "每页 12 款",
    noProducts: "该分类暂无产品",
    noProductsNote: "可以先提交该分类的采购需求，销售会按实际库存与供方确认。",
    detail: "查看详情 →",
    inquire: "询价",
    backToCatalog: "← 返回产品目录",
    inquiryNote: "询价为准 · 不公开标价 · 不设在线加购",
    contactSales: "或直接联系销售",
    specsTitle: "参数表",
    configsTitle: "选一款配置",
    currentConfig: "当前配置",
    viewConfig: "查看该配置详情 →",
    materialsTitle: "材料与特点",
    materialsRequest: "样本目录与证书资料请联系销售索取",
    sameSeries: "同系列",
    inquiryTitle: "提交采购需求",
    inquiryLede: "询价制，不公开标价。填好需求，销售会联系你确认选型、货期与报价。",
    selectedConfig: "已选配置",
    brand: "品牌",
    category: "分类",
    sku: "商品编码",
    model: "型号",
    subcategory: "子类",
    contact: "联系我们",
    companyIntro: "公司介绍",
    support: "支持",
    business: "商务合作",
    certNote: "证书资料可向销售索取",
    rights: "© 2026 上海帝昂实业有限公司保留所有权利。"
  },
  en: {
    home: "Home",
    products: "Products",
    viewAll: "View all →",
    submitInquiry: "Request a Quote",
    viewSeries: "View product lines ↓",
    heroTitle: "Fire Rescue Equipment Solutions Provider",
    heroLead: "One-stop fire rescue equipment service, from selection to delivery.",
    scenariosKicker: "By Scenario · SCENARIOS",
    scenariosTitle: "Start from the scenario, then build the list",
    scenariosSub:
      "No model number needed — start from the operating scenario and open the matching product catalog.",
    scenarioGo: "View equipment for this scenario →",
    catalogTitle: "Products",
    catalogLede:
      "Fire rescue and industrial safety products. Browse by category and request a quote by model. No prices listed; price and lead time come from sales. Certificates available on request.",
    allProducts: "All Products",
    totalCount: (n: number) => `${n} products`,
    perPageNote: "12 per page",
    noProducts: "No products in this category yet",
    noProductsNote: "You can still submit a quote request for this category, and sales will confirm availability.",
    detail: "Details →",
    inquire: "Inquire",
    backToCatalog: "← Back to catalog",
    inquiryNote: "Quote-based pricing · No public prices · No online cart",
    contactSales: "Or contact sales directly",
    specsTitle: "Specifications",
    configsTitle: "Choose a configuration",
    currentConfig: "Current configuration",
    viewConfig: "View this configuration →",
    materialsTitle: "Materials and Features",
    materialsRequest: "Catalogs and certificates are available from sales on request",
    sameSeries: "Same Series",
    inquiryTitle: "Request a Quote",
    inquiryLede: "Quote-based, no public prices. Sales will confirm selection, lead time and pricing.",
    selectedConfig: "Selected configuration",
    brand: "Brand",
    category: "Category",
    sku: "SKU",
    model: "Model",
    subcategory: "Subcategory",
    contact: "Contact",
    companyIntro: "Company",
    support: "Support",
    business: "Partnerships",
    certNote: "Certificates available on request",
    rights: "© 2026 Shanghai Diang Industrial Co., Ltd. All rights reserved."
  }
} as const;

export function fwStrings(locale: Locale) {
  return FW_STRINGS[locale === "en" ? "en" : "zh"];
}

export function displayName(product: ProductRecord, locale: Locale): string {
  return locale === "en" ? product.nameEn || product.nameZh : product.nameZh;
}

export function displaySummary(product: ProductRecord, locale: Locale): string {
  return locale === "en"
    ? product.summaryEn || product.summaryZh
    : product.summaryZh || product.summaryEn;
}

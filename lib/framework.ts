// da-fire 新版整站框架（muse/site-framework-v1）共享层。
// 本文件只含客户端安全的纯函数与常量，不读文件、不引 node 模块，
// 可被客户端组件 import。需要读数据文件的 helpers 在 lib/framework-server.ts。
// 规则：
// - 分类与产品一律以 data/diang-data.json 为唯一来源；款数在运行时算出，不抄高保真稿里的数。
// - 展示分组沿用目录页高保真稿的 6 个展示分类（消防应急装备 / 呼吸防护 / 消防服装 /
//   灭火设备 / 气体检测 / 工业安全），其中“工业安全”是数据文件里 5 个分类（眼面、听力、
//   手部、坠落、工业安全综合）的合并展示，分组口径在目录页上明示。
// - 不编造：没有数据的分类（消防服装、灭火设备）款数为 0，前台如实显示“产品待提供”。

import type { ProductRecord } from "@/lib/db";
import type { Locale } from "@/lib/site";

export type DisplayGroupKey = "fire" | "resp" | "wear" | "ext" | "gas" | "ind";

export type DisplayGroup = {
  key: DisplayGroupKey;
  nameZh: string;
  nameEn: string;
  /** 数据文件里的分类 id；空数组表示该展示分类在数据文件中暂无对应分类。 */
  categoryIds: number[];
  /** 分类卡配图（站内实拍图）。 */
  thumb: string;
  /** 章节 chips：消防应急装备为数据文件里核对过的型号；呼吸防护为数据文件子分类；
      消防服装 / 灭火设备 / 工业安全为分类标签（无产品数据支撑时不写款数）。 */
  chipsZh: string[];
  chipsEn: string[];
};

export const DISPLAY_GROUPS: DisplayGroup[] = [
  {
    key: "fire",
    nameZh: "消防应急装备",
    nameEn: "Fire and Emergency Equipment",
    categoryIds: [7],
    thumb: "/site-images/respiratory-scba-cylinder.jpg",
    chipsZh: ["M8-1800", "M8-2800", "iPak20", "T8500", "T8000", "C900"],
    chipsEn: ["M8-1800", "M8-2800", "iPak20", "T8500", "T8000", "C900"]
  },
  {
    key: "resp",
    nameZh: "呼吸防护",
    nameEn: "Respiratory Protection",
    categoryIds: [1],
    thumb: "/site-images/industrial-respirator-team.jpg",
    chipsZh: ["随弃式口罩", "半面罩", "全面罩", "动力送风", "滤毒盒 / 滤棉"],
    chipsEn: ["Disposable", "Half mask", "Full face", "Powered air", "Filters"]
  },
  {
    key: "wear",
    nameZh: "消防服装",
    nameEn: "Fire Protective Clothing",
    categoryIds: [],
    thumb: "/site-images/firewear-firefighter-portrait.jpg",
    chipsZh: ["灭火防护服", "抢险救援服", "消防靴", "消防手套"],
    chipsEn: ["Firefighting suits", "Rescue suits", "Fire boots", "Fire gloves"]
  },
  {
    key: "ext",
    nameZh: "灭火设备",
    nameEn: "Fire Extinguishing Equipment",
    categoryIds: [],
    thumb: "/site-images/extinguishing-water-foam.jpg",
    chipsZh: ["水基灭火器", "干粉灭火器", "二氧化碳灭火器", "专用灭火装置"],
    chipsEn: ["Water-based", "Dry powder", "CO2", "Special systems"]
  },
  {
    key: "gas",
    nameZh: "气体检测",
    nameEn: "Gas Detection",
    categoryIds: [6],
    thumb: "/site-images/equipment-supply-compartments.jpg",
    chipsZh: ["气体探测器", "火焰探测器", "红外探测"],
    chipsEn: ["Gas detectors", "Flame detectors", "Infrared"]
  },
  {
    key: "ind",
    nameZh: "工业安全",
    nameEn: "Industrial Safety",
    categoryIds: [2, 3, 4, 5, 8],
    thumb: "/site-images/fire-truck-equipment-shelves.jpg",
    chipsZh: ["安全帽", "安全鞋", "坠落防护", "气体检测", "洗消设备"],
    chipsEn: ["Helmets", "Safety shoes", "Fall protection", "Gas detection", "Decon"]
  }
];

export type DisplayGroupWithCount = DisplayGroup & { count: number };

export function groupKeyOfCategoryId(categoryId: number): DisplayGroupKey | undefined {
  return DISPLAY_GROUPS.find((g) => g.categoryIds.includes(categoryId))?.key;
}

export function productsForGroup(key: DisplayGroupKey, products: ProductRecord[]): ProductRecord[] {
  const group = DISPLAY_GROUPS.find((g) => g.key === key);
  if (!group) return [];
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

/** 是否为品牌样本目录页裁图（路径在 /catalog-pages/ 下）。 */
export function isCatalogCropImage(url: string): boolean {
  return url.includes("/catalog-pages/");
}

// ---------------------------------------------------------------------------
// 框架页面的少量界面文案（中 / 英）。英文版去留未定，这里只翻已有中文文案，不编新内容。
// ---------------------------------------------------------------------------

export const FW_STRINGS = {
  zh: {
    home: "首页",
    products: "产品中心",
    viewAll: "查看全部 →",
    downloadCatalog: "下载产品目录 PDF",
    catalogPdfPending: "产品目录 PDF 待提供，正式上线后可下载。",
    submitInquiry: "提交采购需求",
    viewSeries: "查看产品系列 ↓",
    heroTitle: "消防救援装备解决方案供应商",
    heroLead: "从选型到交付，一站式消防救援装备服务。",
    scenariosKicker: "按场景找 · SCENARIOS",
    scenariosTitle: "先定场景，再配清单",
    scenariosSub: "不知道型号没关系，先说作业场景。每个场景只作入口标签，点进去是对应分类的筛选目录，产品清单以服务器数据为准，正式版由销售核对。",
    scenarioGo: "查看该场景装备 →",
    catalogTitle: "产品中心",
    catalogLede: "消防救援装备与工业安全防护产品，按分类浏览、按型号询价。站内不标价，价格与交期以销售报价为准；证书资料可向销售索取。",
    allProducts: "全部产品",
    totalCount: (n: number) => `共 ${n} 款`,
    perPageNote: "每页 12 款",
    noProducts: "该分类暂无产品",
    noProductsNote: "产品待提供。可以先提交该分类的采购需求，销售会按实际库存与供方确认。",
    imagePending: "图片待提供",
    detail: "查看详情 →",
    inquire: "询价",
    backToCatalog: "← 返回产品目录",
    inquiryNote: "询价为准 · 不公开标价 · 不设在线加购",
    contactSales: "或直接联系销售",
    specsTitle: "参数表",
    specsNote: "以下参数全部来自仓库数据文件；数据文件里没有的项，写“待提供”，不推测、不补数。",
    dimensionsWeight: "尺寸 / 重量",
    certifications: "认证标准",
    pending: "待提供",
    pendingNote: "数据文件中未提供，需以品牌样本核对",
    configsTitle: "选一款配置",
    currentConfig: "当前配置",
    viewConfig: "查看该配置详情 →",
    noOtherConfigs: "暂无其他配置（数据文件中未提供）。",
    materialsTitle: "材料与特点",
    materialsNote: "只写数据文件里确认的内容；没有的，留“待提供”。",
    advantagesPending: "优势描述待提供：数据文件中未提供，演示稿不自行总结卖点，待品牌样本核对后补充。",
    downloadsTitle: "文件与证书",
    downloadsNote: "工程客户要的硬资料。真实文件尚未提供，此处不设假下载链接。",
    catalogPdf: "产品样本目录 PDF",
    certificates: "证书资料",
    techSheet: "技术参数页（PDF）",
    downloadPdf: "下载 PDF ↓",
    requestCert: "索取证书 ↓",
    sameSeries: "同系列",
    sameSeriesNote: "同分类其他产品，型号与描述均出自数据文件。",
    inquiryTitle: "提交采购需求",
    inquiryLede: "询价制，不公开标价。填好需求，销售会联系你确认选型、货期与报价。",
    selectedConfig: "已选配置",
    brand: "品牌",
    category: "分类",
    sku: "商品编码",
    model: "型号",
    subcategory: "子类",
    source: "资料来源",
    subscribeTitle: "接收帝昂的行业资讯、选型指南与产品目录",
    subscribePlaceholder: "电子邮件地址",
    subscribePending: "订阅功能待上线",
    pageBuilding: "页面建设中",
    accountPending: "账号信息待提供",
    langPending: "英文版去留待确认",
    contact: "联系我们",
    companyIntro: "公司介绍",
    support: "支持",
    business: "商务合作",
    followUs: "关注我们",
    certNote: "证书资料可向销售索取",
    rights: "© 2026 上海帝昂实业有限公司保留所有权利。",
    groupingNote:
      "数据口径：款数全部取自仓库数据文件（data/diang-data.json），运行时算出；“工业安全”为眼面防护、听力防护、手部防护、坠落防护、工业安全综合 5 个分类合并展示。消防服装与灭火设备在数据文件中暂无产品，款数待提供，不编造。"
  },
  en: {
    home: "Home",
    products: "Products",
    viewAll: "View all →",
    downloadCatalog: "Download catalog PDF",
    catalogPdfPending: "Catalog PDF not yet available.",
    submitInquiry: "Request a Quote",
    viewSeries: "View product lines ↓",
    heroTitle: "Fire Rescue Equipment Solutions Provider",
    heroLead: "One-stop fire rescue equipment service, from selection to delivery.",
    scenariosKicker: "By Scenario · SCENARIOS",
    scenariosTitle: "Start from the scenario, then build the list",
    scenariosSub:
      "No model number needed — start from the operating scenario. Each card links to the matching catalog filter; counts come from the server data file.",
    scenarioGo: "View equipment for this scenario →",
    catalogTitle: "Products",
    catalogLede:
      "Fire rescue and industrial safety products. Browse by category and request a quote by model. No prices listed; price and lead time come from sales. Certificates available on request.",
    allProducts: "All Products",
    totalCount: (n: number) => `${n} products`,
    perPageNote: "12 per page",
    noProducts: "No products in this category yet",
    noProductsNote: "Products to be provided. You can still submit a quote request for this category.",
    imagePending: "Image to be provided",
    detail: "Details →",
    inquire: "Inquire",
    backToCatalog: "← Back to catalog",
    inquiryNote: "Quote-based pricing · No public prices · No online cart",
    contactSales: "Or contact sales directly",
    specsTitle: "Specifications",
    specsNote: "All parameters come from the data file. Items missing from the data file are marked “to be provided”.",
    dimensionsWeight: "Dimensions / Weight",
    certifications: "Certifications",
    pending: "To be provided",
    pendingNote: "Not in the data file; to be verified against brand samples",
    configsTitle: "Choose a configuration",
    currentConfig: "Current configuration",
    viewConfig: "View this configuration →",
    noOtherConfigs: "No other configurations (not in the data file).",
    materialsTitle: "Materials and Features",
    materialsNote: "Only confirmed data-file content is shown; the rest is marked “to be provided”.",
    advantagesPending: "Advantages to be provided: not in the data file.",
    downloadsTitle: "Documents and Certificates",
    downloadsNote: "Hard documents for engineering customers. Real files are not yet available; no fake download links.",
    catalogPdf: "Product catalog PDF",
    certificates: "Certificates",
    techSheet: "Technical data sheet (PDF)",
    downloadPdf: "Download PDF ↓",
    requestCert: "Request certificates ↓",
    sameSeries: "Same Series",
    sameSeriesNote: "Other products in the same category, from the data file.",
    inquiryTitle: "Request a Quote",
    inquiryLede: "Quote-based, no public prices. Sales will confirm selection, lead time and pricing.",
    selectedConfig: "Selected configuration",
    brand: "Brand",
    category: "Category",
    sku: "SKU",
    model: "Model",
    subcategory: "Subcategory",
    source: "Source",
    subscribeTitle: "Industry news, selection guides and catalogs from Diang",
    subscribePlaceholder: "Email address",
    subscribePending: "Subscription is not live yet",
    pageBuilding: "Page under construction",
    accountPending: "Account info to be provided",
    langPending: "English version to be confirmed",
    contact: "Contact",
    companyIntro: "Company",
    support: "Support",
    business: "Partnerships",
    followUs: "Follow Us",
    certNote: "Certificates available on request",
    rights: "© 2026 Shanghai Diang Industrial Co., Ltd. All rights reserved.",
    groupingNote:
      "Counts come from the data file (data/diang-data.json). “Industrial Safety” merges Eye and Face, Hearing, Hand, Fall Protection and Industrial Safety categories. Fire Protective Clothing and Fire Extinguishing Equipment have no products in the data file yet."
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

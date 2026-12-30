// da-fire 新版整站框架（muse/site-framework-v1）共享层。
// 本文件只含客户端安全的纯函数与常量，不读文件、不引 node 模块，
// 可被客户端组件 import。需要读数据文件的 helpers 在 lib/framework-server.ts。
// 规则：
// - 分类与产品一律以数据文件为唯一来源；款数在运行时算出，不抄高保真稿里的数。
// - 展示分组为 10 个一级大类（2026-12-23 按消防救援产品架构报告：个人防护 /
//   呼吸防护 / 灭火装备 / 抢险救援 / 侦检搜救·通信照明 / 洗消与危化处置 /
//   特殊场景救援 / 车辆与智能装备 / 固定灭火与建筑消防 / 工业安全 PPE）。
//   产品归属先按二级子类词表定，词表没有的再按数据分类中文名匹配；
//   空类目先行上架作选型询价入口，产品分批补，款数如实显示（含 0）。
//   旧 6 大类 URL 参数兼容：wear→ppe、gas→detect，fire 为旧组合类单独处理（见目录页）。
// - 不编造：缺失的数据前台直接不显示，不留占位标签或内部说明文字。

import type { ProductRecord } from "@/lib/db";
import { productSubcategoryKey, subcategoryDef } from "@/lib/taxonomy";
import type { Locale } from "@/lib/site";

export type DisplayGroupKey =
  | "ppe"
  | "resp"
  | "ext"
  | "rescue"
  | "detect"
  | "decon"
  | "special"
  | "vehicle"
  | "fixed"
  | "ind";

export type DisplayGroup = {
  key: DisplayGroupKey;
  nameZh: string;
  nameEn: string;
  /** 归入该展示分类的数据分类中文名（服务端按名解析为 id）。 */
  categoryNamesZh: string[];
  /** 分类卡配图（Pexels 免费商用图，2026-12-20 换图）。 */
  thumb: string;
  /** 章节 chips：与二级子类对齐的真实子类名（不写站内无产品的词）。 */
  chipsZh: string[];
  chipsEn: string[];
  /** 类目可供范围一句话（空类目选型询价页与目录页类目说明共用，只写品类事实）。 */
  introZh: string;
  introEn: string;
};

export const DISPLAY_GROUPS: DisplayGroup[] = [
  {
    key: "ppe",
    nameZh: "个人防护装备",
    nameEn: "Personal Protective Equipment",
    categoryNamesZh: ["消防服装", "个人防护装备"],
    thumb: "/site-images/card-firewear.jpg",
    chipsZh: ["灭火/抢险防护服", "特种防护服", "消防头盔", "消防手套", "消防靴"],
    chipsEn: ["Firefighting / rescue suits", "Special suits", "Fire helmets", "Fire gloves", "Fire boots"],
    introZh: "灭火、抢险与特种作业的全身防护：防护服、头盔、手套与消防靴，按危害类型与作业场景成套配置。",
    introEn: "Full-body protection for firefighting, rescue and special operations: suits, helmets, gloves and boots, configured by hazard and scenario."
  },
  {
    key: "resp",
    nameZh: "呼吸防护",
    nameEn: "Respiratory Protection",
    categoryNamesZh: ["呼吸防护"],
    thumb: "/site-images/card-respiratory.jpg",
    chipsZh: ["正压式空气呼吸器", "防颗粒物口罩", "半面罩", "全面罩", "滤毒盒/滤棉"],
    chipsEn: ["SCBA", "Particulate masks", "Half masks", "Full face masks", "Filters"],
    introZh: "供气式与过滤式呼吸防护：空气呼吸器、供气系统、压缩机与过滤式面罩，按缺氧与有害气体环境选型。",
    introEn: "Supplied-air and air-purifying respiratory protection: SCBA, air supply, compressors and filtering facepieces for oxygen-deficient and hazardous-gas work."
  },
  {
    key: "ext",
    nameZh: "灭火装备",
    nameEn: "Fire Extinguishing Equipment",
    categoryNamesZh: ["灭火设备", "灭火装备"],
    thumb: "/site-images/card-extinguishing.jpg",
    chipsZh: ["灭火器", "锂电池专用灭火装置", "D类金属火灾灭火器", "水带/水枪/接口", "泡沫设备与泡沫液"],
    chipsEn: ["Extinguishers", "Lithium-battery extinguishing", "Class D extinguishers", "Hose and nozzles", "Foam equipment"],
    introZh: "从手提灭火器到水带水枪、泵炮与泡沫系统，按火灾类型、保护面积与供水条件配置。",
    introEn: "From portable extinguishers to hose, nozzles, pumps and foam systems, specified by fire class, protected area and water supply."
  },
  {
    key: "rescue",
    nameZh: "抢险救援",
    nameEn: "Technical Rescue",
    categoryNamesZh: ["消防应急装备", "消防救援装备", "抢险救援"],
    thumb: "/site-images/vehicle-rescue-hydraulic-tool.jpg",
    chipsZh: ["液压破拆救援工具", "机动破拆", "顶撑支护", "绳索救援", "救生器材", "堵漏"],
    chipsEn: ["Hydraulic rescue tools", "Powered rescue tools", "Shoring", "Rope rescue", "Lifesaving", "Leak sealing"],
    introZh: "破拆、顶撑、绳索、救生与堵漏装备，按救援流程成套配置，适用于消防队与企业专职队。",
    introEn: "Extrication, shoring, rope, lifesaving and sealing equipment, configured as one rescue workflow for fire and enterprise brigades."
  },
  {
    key: "detect",
    nameZh: "侦检搜救·通信照明",
    nameEn: "Detection, Search, Comms and Lighting",
    categoryNamesZh: ["气体检测", "侦检搜救"],
    thumb: "/site-images/card-gas-detection.jpg",
    chipsZh: ["气体探测报警", "火焰探测器", "热成像", "生命探测/侦检", "照明排烟", "通信指挥"],
    chipsEn: ["Fixed gas detectors", "Flame detectors", "Thermal imaging", "Life detection", "Lighting and ventilation", "Communications"],
    introZh: "气体与火焰检测、热成像、生命探测、照明排烟与通信指挥，先侦检、再处置。",
    introEn: "Gas and flame detection, thermal imaging, life detection, lighting, ventilation and command communications — detect first, then act."
  },
  {
    key: "decon",
    nameZh: "洗消与危化处置",
    nameEn: "Decontamination and Hazmat",
    categoryNamesZh: ["洗消与危化处置"],
    thumb: "/site-images/scenario-hazmat.jpg",
    chipsZh: ["输转", "洗消帐篷/淋浴/洗消剂", "危化围堵收集"],
    chipsEn: ["Transfer equipment", "Decontamination", "Hazmat containment"],
    introZh: "危化泄漏的输转、围堵收集与人员装备洗消，按处置流程成套配置。",
    introEn: "Transfer, containment and decontamination for hazardous-material incidents, configured as one response workflow."
  },
  {
    key: "special",
    nameZh: "特殊场景救援",
    nameEn: "Special-Scenario Rescue",
    categoryNamesZh: ["特殊场景救援"],
    thumb: "/site-images/high-rise-rescue-ladder.jpg",
    chipsZh: ["水域救援", "森林消防"],
    chipsEn: ["Water rescue", "Forest firefighting"],
    introZh: "水域与森林等特殊场景的救援装备，按地域风险与季节储备配置。",
    introEn: "Rescue equipment for water and forest scenarios, provisioned by regional risk and season."
  },
  {
    key: "vehicle",
    nameZh: "车辆与智能装备",
    nameEn: "Vehicles and Smart Equipment",
    categoryNamesZh: ["车辆与智能装备"],
    thumb: "/site-images/fire-truck-equipment-shelves.jpg",
    chipsZh: ["消防车", "消防机器人/无人机"],
    chipsEn: ["Fire vehicles", "Fire robots and drones"],
    introZh: "消防车、消防机器人与侦察无人机，按辖区风险与站点配置做方案型选型询价。",
    introEn: "Fire vehicles, firefighting robots and recon drones, specified as project inquiries by district risk and station provision."
  },
  {
    key: "fixed",
    nameZh: "固定灭火与建筑消防",
    nameEn: "Fixed Suppression and Building Fire Systems",
    categoryNamesZh: ["固定灭火与建筑消防"],
    thumb: "/site-images/equipment-supply-compartments.jpg",
    chipsZh: ["气体/细水雾/厨房/储能灭火", "报警与应急照明疏散"],
    chipsEn: ["Fixed suppression systems", "Alarm and emergency lighting"],
    introZh: "固定灭火、火灾报警与应急照明疏散产品询价；设计、施工与验收须由具备相应资质的单位承担。",
    introEn: "Fixed suppression, fire alarm and emergency-lighting products; design, installation and acceptance require qualified contractors."
  },
  {
    key: "ind",
    nameZh: "工业安全 PPE",
    nameEn: "Industrial Safety PPE",
    categoryNamesZh: ["眼面防护", "听力防护", "手部防护", "坠落防护", "工业安全", "工业安全综合"],
    thumb: "/site-images/card-industrial.jpg",
    chipsZh: ["听力防护", "眼面防护", "坠落防护", "足部防护", "手部防护"],
    chipsEn: ["Hearing", "Eye & face", "Fall protection", "Foot protection", "Hand protection"],
    introZh: "听力、眼面、手部、坠落、足部与头部防护，按工业作业危害逐项配置。",
    introEn: "Hearing, eye, hand, fall, foot and head protection, specified hazard by hazard for industrial work."
  }
]

/** 服务端解析后的展示分类：带数据分类 id 与运行时款数。 */
export type DisplayGroupWithCount = DisplayGroup & { count: number; categoryIds: number[] };

export function productsForGroup(
  group: Pick<DisplayGroup, "key">,
  products: ProductRecord[]
): ProductRecord[] {
  return products.filter((p) => groupForProduct(p)?.key === group.key);
}

/** 旧 6 大类 URL 参数兼容：wear（消防服装）→ ppe，gas（气体检测）→ detect。
 *  fire（消防救援装备）是旧组合类（头盔+液压工具，现分属 ppe/rescue），目录页单独处理。 */
export const LEGACY_GROUP_ALIASES: Record<string, DisplayGroupKey> = {
  wear: "ppe",
  gas: "detect"
};

export function resolveGroupKey(key: string | undefined): string {
  if (!key) return "";
  return LEGACY_GROUP_ALIASES[key] || key;
}

/** 产品所属一级大类：先按二级子类词表定，词表没有的再按数据分类中文名匹配。 */
export function groupForProduct(product: ProductRecord): DisplayGroup | undefined {
  const sub = subcategoryDef(productSubcategoryKey(product));
  if (sub) return DISPLAY_GROUPS.find((g) => g.key === sub.group);
  return DISPLAY_GROUPS.find((g) => g.categoryNamesZh.includes(product.categoryNameZh));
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
    noProducts: "选型询价",
    noProductsNote: "该类装备按场景与规格选型询价：说清使用场景、数量与期望交付时间，销售确认选型、货期与报价。",
    selectionPoints: "选型要点",
    inquireCategory: "按该类装备询价",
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
    relatedProducts: "相关产品",
    backToCategory: "← 返回该分类目录",
    browseAll: "浏览全部产品 →",
    applicableScenario: "适用场景",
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
    noProducts: "Selection Inquiry",
    noProductsNote: "This equipment is quoted by scenario and specification: share the use case, quantity and expected delivery, and sales will confirm selection, lead time and pricing.",
    selectionPoints: "Selection points",
    inquireCategory: "Inquire for this category",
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
    relatedProducts: "Related Products",
    backToCategory: "← Back to this category",
    browseAll: "Browse all products →",
    applicableScenario: "Applicable scenarios",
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

/**
 * 英文页品牌显示：品牌常为「MSA 梅思安」「霍尼韦尔 Honeywell」式中英并写，
 * 英文版只留非中文段；纯中文品牌无英文段时返回空串（不露中文、不编造译名）。
 */
export function displayBrand(product: ProductRecord, locale: Locale): string {
  const brand = (product.brand || "").trim();
  if (locale !== "en" || !brand) return brand;
  return brand
    .split(/\s+/)
    .filter((part) => !/[\u4e00-\u9fff]/.test(part))
    .join(" ");
}

/** 参数来源显示：英文版只显示 sourceDocumentEn，缺失或含中文时隐藏该行。 */
export function displaySourceDocument(
  product: ProductRecord,
  locale: Locale
): string {
  if (locale === "en") {
    const en = (product.sourceDocumentEn || "").trim();
    return en && !/[\u4e00-\u9fff]/.test(en) ? en : "";
  }
  return (product.sourceDocument || "").trim();
}

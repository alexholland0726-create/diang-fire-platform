// da-fire 产品二级子类受控词表（2026-12-20 分类细化）。
// 一级 6 大类见 lib/framework.ts DISPLAY_GROUPS；二级子类只按功能/形态分，
// 属性（电子、通讯、防雾、材质、制式等）不进分类树。
// 种子产品在 lib/product-seeds.ts 以 subcategoryKey 落字段；
// 服务器后台 30 款字段不在代码里，用下方 id 映射表补一级/二级分类
// （长期方案是后台表单加子类下拉，词表稳定后再做）。
// 本文件只含纯常量与纯函数，可被客户端组件 import。

import type { ProductRecord } from "@/lib/db";

export type SubcategoryDef = {
  key: string;
  /** 所属一级大类 key（与 DISPLAY_GROUPS 的 key 对应）。 */
  group: string;
  nameZh: string;
  nameEn: string;
};

export const SUBCATEGORIES: SubcategoryDef[] = [
  // 消防救援装备（空呼统一归呼吸防护后，本类只剩头盔与液压救援工具）
  { key: "fire-helmet", group: "fire", nameZh: "消防/救援头盔", nameEn: "Fire / Rescue Helmets" },
  { key: "hydraulic-rescue-tools", group: "fire", nameZh: "液压破拆救援工具", nameEn: "Hydraulic Rescue Tools" },

  // 呼吸防护（第一刀按供气式 vs 过滤式：整机/供气系统/面罩/压缩机在前，过滤式在后）
  { key: "scba", group: "resp", nameZh: "正压式空气呼吸器", nameEn: "SCBA" },
  { key: "air-supply-system", group: "resp", nameZh: "供气系统", nameEn: "Air Supply Systems" },
  { key: "scba-mask", group: "resp", nameZh: "空气呼吸器面罩", nameEn: "SCBA Facepieces" },
  { key: "breathing-air-compressor", group: "resp", nameZh: "呼吸空气压缩机", nameEn: "Breathing Air Compressors" },
  { key: "particulate-mask", group: "resp", nameZh: "防颗粒物口罩", nameEn: "Particulate Respirators" },
  { key: "half-mask", group: "resp", nameZh: "半面罩", nameEn: "Half Masks" },
  { key: "full-face-mask", group: "resp", nameZh: "全面罩", nameEn: "Full Face Masks" },
  { key: "filters", group: "resp", nameZh: "滤毒盒/滤棉", nameEn: "Filters and Cartridges" },
  { key: "powered-air", group: "resp", nameZh: "动力送风/长管呼吸器", nameEn: "Powered Air / Supplied Air" },

  // 消防服装（按功能分，17式/20式制式作属性不进分类树）
  { key: "fire-suit", group: "wear", nameZh: "灭火/抢险防护服", nameEn: "Firefighting / Rescue Suits" },
  { key: "special-suit", group: "wear", nameZh: "特种防护服", nameEn: "Special Protective Suits" },
  { key: "wear-helmet", group: "wear", nameZh: "消防头盔", nameEn: "Fire Helmets" },
  { key: "fire-gloves", group: "wear", nameZh: "消防手套", nameEn: "Fire Gloves" },
  { key: "fire-boots", group: "wear", nameZh: "消防靴", nameEn: "Fire Boots" },

  // 灭火设备（按灭火对象分）
  { key: "lithium-extinguishing", group: "ext", nameZh: "锂电池专用灭火装置", nameEn: "Lithium-Battery Extinguishing" },
  { key: "class-d-extinguisher", group: "ext", nameZh: "D类金属火灾灭火器", nameEn: "Class D Extinguishers" },

  // 气体检测
  { key: "gas-detector", group: "gas", nameZh: "固定式气体探测器", nameEn: "Fixed Gas Detectors" },
  { key: "flame-detector", group: "gas", nameZh: "火焰探测器", nameEn: "Flame Detectors" },

  // 工业安全（按防护部位分）
  { key: "hearing-earmuff", group: "ind", nameZh: "听力防护-耳罩", nameEn: "Hearing - Earmuffs" },
  { key: "hearing-earplug", group: "ind", nameZh: "听力防护-耳塞", nameEn: "Hearing - Earplugs" },
  { key: "eye-glasses", group: "ind", nameZh: "眼面防护-防护眼镜", nameEn: "Eye - Safety Glasses" },
  { key: "eye-goggles", group: "ind", nameZh: "眼面防护-护目镜/眼罩", nameEn: "Eye - Goggles" },
  { key: "hand-chemical-gloves", group: "ind", nameZh: "手部防护-防化手套", nameEn: "Hand - Chemical Gloves" },
  { key: "fall-harness", group: "ind", nameZh: "坠落防护-全身式安全带", nameEn: "Fall - Full Body Harnesses" },
  { key: "fall-srl", group: "ind", nameZh: "坠落防护-速差自控器", nameEn: "Fall - Self-Retracting Lifelines" },
  { key: "foot-safety-shoes", group: "ind", nameZh: "足部防护-安全鞋靴", nameEn: "Foot - Safety Footwear" },
  { key: "head-safety-helmet", group: "ind", nameZh: "头部防护-安全帽", nameEn: "Head - Safety Helmets" }
];

const SUBCATEGORY_BY_KEY = new Map(SUBCATEGORIES.map((s) => [s.key, s]));

export function subcategoryDef(key: string | undefined): SubcategoryDef | undefined {
  return key ? SUBCATEGORY_BY_KEY.get(key) : undefined;
}

export function subcategoriesForGroup(groupKey: string): SubcategoryDef[] {
  return SUBCATEGORIES.filter((s) => s.group === groupKey);
}

/**
 * 服务器后台 30 款（id 1–8、10–31）的二级子类映射。
 * 这些产品的字段存在服务器数据文件里，代码里只能按 id 套用；
 * 若后台删除并复用 id，须同步改此表。
 */
export const SERVER_PRODUCT_SUBCATEGORY: Record<number, string> = {
  // 呼吸防护：长航时/RHZK 空呼整机 6 款 + RIT/移动供气源供气系统 2 款
  1: "scba",
  4: "scba",
  5: "scba",
  6: "scba",
  7: "scba",
  8: "scba",
  10: "air-supply-system",
  31: "air-supply-system",
  // 消防服装
  2: "fire-suit",
  11: "fire-suit",
  12: "fire-suit",
  13: "fire-suit",
  14: "fire-suit",
  15: "special-suit",
  16: "special-suit",
  17: "special-suit",
  20: "wear-helmet",
  21: "wear-helmet",
  3: "fire-gloves",
  18: "fire-gloves",
  19: "fire-gloves",
  22: "fire-boots",
  23: "fire-boots",
  // 灭火设备
  27: "lithium-extinguishing",
  28: "lithium-extinguishing",
  24: "class-d-extinguisher",
  25: "class-d-extinguisher",
  26: "class-d-extinguisher",
  // 消防救援装备
  29: "hydraulic-rescue-tools",
  30: "hydraulic-rescue-tools"
};

/** 产品的二级子类 key：种子读字段，服务器产品读 id 映射表，都没有则为空。 */
export function productSubcategoryKey(
  product: Pick<ProductRecord, "id" | "subcategoryKey">
): string {
  return product.subcategoryKey || SERVER_PRODUCT_SUBCATEGORY[product.id] || "";
}

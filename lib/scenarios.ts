// 详情页「适用场景」文案（2026-12-23 详情页转化补强）。
// 只按二级子类/一级大类的功能定位写采购场景，不写性能承诺、
// 不写标准等级与防护效果；具体适用范围以产品参数与销售确认为准。
// 中英同步维护；子类词表外产品回落大类文案，再回落通用文案。

import type { ProductRecord } from "@/lib/db";
import { groupForProduct } from "@/lib/framework";
import { productSubcategoryKey } from "@/lib/taxonomy";
import type { Locale } from "@/lib/site";

type ScenarioText = { zh: string; en: string };

const SUBCATEGORY_SCENARIOS: Record<string, ScenarioText> = {
  "fire-helmet": {
    zh: "消防灭火与抢险救援作业的头部防护配置",
    en: "Head protection for firefighting and rescue operations"
  },
  "powered-rescue-tools": {
    zh: "交通事故、建筑倒塌等抢险救援中的机动切割破拆作业",
    en: "Powered cutting work in road-traffic and collapse rescue"
  },
  shoring: {
    zh: "车辆事故稳定、建筑倒塌顶撑支护等抢险救援作业",
    en: "Vehicle stabilization and structural shoring in rescue operations"
  },
  "rope-rescue": {
    zh: "高空、深井、山岳等绳索救援与人员升降作业",
    en: "Rope rescue and personnel lowering/raising at height, in shafts and in mountain terrain"
  },
  lifesaving: {
    zh: "高层建筑人员疏散逃生与伤员搬运转移等救生作业",
    en: "Evacuation from height and casualty handling and transfer"
  },
  plugging: {
    zh: "危化品泄漏、管道破裂等事故的临时堵漏作业",
    en: "Temporary leak sealing for hazardous-material spills and pipe failures"
  },
  "fire-extinguisher": {
    zh: "建筑、仓储、工业场所初起火灾的手提式灭火配置",
    en: "Portable extinguishing provision for incipient fires in buildings, warehouses and industrial sites"
  },
  "hose-nozzle": {
    zh: "消防供水与灭火射水作业的水带、水枪配置",
    en: "Hose and nozzle provision for firefighting water supply and suppression"
  },
  foam: {
    zh: "油类、化工等 B 类及 A 类火灾的泡沫灭火配置",
    en: "Foam extinguishing provision for Class B liquid-fuel and Class A fires"
  },
  "hydraulic-rescue-tools": {
    zh: "交通事故、建筑倒塌等抢险救援中的破拆与扩张作业",
    en: "Forcible entry and spreading work in road-traffic and collapse rescue"
  },
  scba: {
    zh: "火灾扑救、抢险救援及缺氧或有害气体环境作业的呼吸防护配置",
    en: "Respiratory protection for firefighting, rescue, and work in oxygen-deficient or hazardous-gas environments"
  },
  "air-supply-system": {
    zh: "长时间救援、狭小空间作业等需要持续供气的呼吸防护配置",
    en: "Continuous air supply for extended rescue and confined-space work"
  },
  "scba-mask": {
    zh: "与空气呼吸器配套使用的面部呼吸防护配置",
    en: "Facepiece configuration used with self-contained breathing apparatus"
  },
  "breathing-air-compressor": {
    zh: "消防站、救援队等单位为呼吸器气瓶充装呼吸空气的后勤保障配置",
    en: "Breathing-air cylinder refilling support for fire stations and rescue teams"
  },
  "particulate-mask": {
    zh: "粉尘作业场所的日常呼吸防护配置",
    en: "Day-to-day respiratory protection in dusty workplaces"
  },
  "half-mask": {
    zh: "需要可更换滤材的工业作业呼吸防护配置",
    en: "Industrial respiratory protection where replaceable filters are required"
  },
  "full-face-mask": {
    zh: "需要面部与呼吸同时防护的工业作业配置",
    en: "Industrial work requiring combined face and respiratory protection"
  },
  filters: {
    zh: "过滤式呼吸防护面罩的滤毒盒/滤棉更换配置",
    en: "Replacement cartridges and filters for air-purifying respirators"
  },
  "powered-air": {
    zh: "长时间佩戴呼吸防护装备的工业作业配置",
    en: "Industrial work involving extended wear of respiratory protection"
  },
  "fire-suit": {
    zh: "灭火与抢险救援作业的全身防护服装配置",
    en: "Full-body protective clothing for firefighting and rescue operations"
  },
  "special-suit": {
    zh: "特种作业环境下的专用防护服装配置，具体适用范围请结合参数向销售确认",
    en: "Special-purpose protective clothing for specific operating environments; confirm the applicable scope with sales"
  },
  "wear-helmet": {
    zh: "灭火与抢险救援作业的头部防护配置",
    en: "Head protection for firefighting and rescue operations"
  },
  "fire-gloves": {
    zh: "灭火与抢险救援作业的手部防护配置",
    en: "Hand protection for firefighting and rescue operations"
  },
  "fire-boots": {
    zh: "灭火与抢险救援作业的足部防护配置",
    en: "Foot protection for firefighting and rescue operations"
  },
  "lithium-extinguishing": {
    zh: "锂电池存放、充电与使用场所的专用灭火配置",
    en: "Dedicated extinguishing provision for lithium-battery storage, charging, and use areas"
  },
  "class-d-extinguisher": {
    zh: "金属材料加工与存放场所的 D 类火灾灭火配置",
    en: "Class D fire extinguishing provision for metalworking and metal storage areas"
  },
  "gas-detector": {
    zh: "工业场所固定点位监测与便携巡检、有限空间作业的气体探测报警配置",
    en: "Gas detection and alarm provision for fixed-point monitoring, portable inspection and confined-space work in industrial facilities"
  },
  "thermal-imaging": {
    zh: "火场搜救、火点定位与余火排查的热成像配置",
    en: "Thermal imaging provision for fireground search and rescue, fire location and overhaul"
  },
  "life-detection": {
    zh: "倒塌搜救被困人员定位与危化、放射现场侦检配置",
    en: "Life detection for collapse search and recon provision for hazmat and radiological incidents"
  },
  "lighting-ventilation": {
    zh: "火场与夜间救援照明、建筑火灾排烟与地下空间通风配置",
    en: "Lighting for firegrounds and night rescue, plus smoke ventilation and below-grade air movement"
  },
  communications: {
    zh: "消防队伍日常通信、现场指挥联络与爆炸危险环境通信配置",
    en: "Fire-service daily communications, incident command links and communications in explosive atmospheres"
  },
  transfer: {
    zh: "危化液体泄漏输转、回收与临时收集暂存配置",
    en: "Transfer, recovery and temporary collection of spilled hazardous liquids"
  },
  decontamination: {
    zh: "危化事故现场人员与装备洗消配置",
    en: "Personnel and equipment decontamination at hazmat incidents"
  },
  containment: {
    zh: "泄漏扩散围堵控制与污染物吸附收集配置",
    en: "Spill containment and absorbent collection of pollutants"
  },
  "flame-detector": {
    zh: "工业场所火焰监测与火灾报警联动配置",
    en: "Flame detection and fire-alarm integration in industrial facilities"
  },
  "hearing-earmuff": {
    zh: "高噪声作业场所的听力防护配置",
    en: "Hearing protection in high-noise workplaces"
  },
  "hearing-earplug": {
    zh: "高噪声作业场所的听力防护配置",
    en: "Hearing protection in high-noise workplaces"
  },
  "eye-glasses": {
    zh: "工业作业中的眼部防护配置",
    en: "Eye protection for industrial work"
  },
  "eye-goggles": {
    zh: "粉尘、飞溅等作业环境中的眼部防护配置",
    en: "Eye protection in dusty or splash-prone work environments"
  },
  "hand-chemical-gloves": {
    zh: "接触化学品作业的手部防护配置，具体适用化学品请结合参数向销售确认",
    en: "Hand protection for chemical-handling work; confirm applicable chemicals with sales"
  },
  "fall-harness": {
    zh: "高处作业的坠落防护配置",
    en: "Fall protection for work at height"
  },
  "fall-srl": {
    zh: "高处作业中需要自锁防坠的坠落防护配置",
    en: "Self-retracting fall arrest for work at height"
  },
  "foot-safety-shoes": {
    zh: "工业作业场所的足部防护配置",
    en: "Foot protection in industrial workplaces"
  },
  "head-safety-helmet": {
    zh: "建筑施工与工业作业场所的头部防护配置",
    en: "Head protection on construction sites and in industrial workplaces"
  }
};

const GROUP_SCENARIOS: Record<string, ScenarioText> = {
  rescue: {
    zh: "消防灭火与抢险救援作业装备配置",
    en: "Equipment for firefighting and rescue operations"
  },
  resp: {
    zh: "消防救援与工业作业的呼吸防护配置，具体适用范围请结合参数向销售确认",
    en: "Respiratory protection for fire rescue and industrial work; confirm the applicable scope with sales"
  },
  ppe: {
    zh: "灭火与抢险救援作业的个人防护装备配置",
    en: "Personal protective equipment for firefighting and rescue operations"
  },
  ext: {
    zh: "场所初期火灾灭火配置，具体适用火灾类型请结合参数向销售确认",
    en: "Incipient-fire extinguishing provision; confirm applicable fire classes with sales"
  },
  detect: {
    zh: "侦检搜救、通信照明与气体火焰监测报警配置",
    en: "Detection and search, communications and lighting, and gas/flame monitoring provision"
  },
  decon: {
    zh: "危化泄漏输转、围堵收集与现场洗消处置配置",
    en: "Hazardous-liquid transfer, containment and on-site decontamination provision"
  },
  ind: {
    zh: "工业作业场所的个人安全防护配置",
    en: "Personal safety protection in industrial workplaces"
  }
};

const GENERIC_SCENARIO: ScenarioText = {
  zh: "消防救援与工业安全采购场景，具体适用范围请结合参数向销售确认",
  en: "Fire rescue and industrial safety procurement; confirm the applicable scope with sales"
};

/** 产品的适用场景句：二级子类优先，其次一级大类，最后通用表述。 */
export function applicableScenario(product: ProductRecord, locale: Locale): string {
  const sub = SUBCATEGORY_SCENARIOS[productSubcategoryKey(product)];
  if (sub) return locale === "en" ? sub.en : sub.zh;
  const group = groupForProduct(product);
  const groupText = group ? GROUP_SCENARIOS[group.key] : undefined;
  const text = groupText ?? GENERIC_SCENARIO;
  return locale === "en" ? text.en : text.zh;
}

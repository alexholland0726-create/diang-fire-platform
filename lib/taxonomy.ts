// da-fire 产品二级子类受控词表（2026-12-23 按消防救援产品架构报告扩到 10 一级类）。
// 一级 10 大类见 lib/framework.ts DISPLAY_GROUPS；二级子类只按功能/形态分，
// 现有产品细粒度子类保留，报告中的缺失品类以空子类先行上架（选型询价入口，产品分批补）；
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
  /** 空类目选型询价页文案：可供范围（只写品类事实）。 */
  scopeZh?: string;
  scopeEn?: string;
  /** 空类目选型询价页文案：选型要点（分号分隔）。 */
  selectionZh?: string;
  selectionEn?: string;
};

export const SUBCATEGORIES: SubcategoryDef[] = [
  // 1 个人防护装备（原消防服装 + 原消防救援装备中的头盔）
  { key: "fire-suit", group: "ppe", nameZh: "灭火/抢险防护服", nameEn: "Firefighting / Rescue Suits" },
  { key: "special-suit", group: "ppe", nameZh: "特种防护服", nameEn: "Special Protective Suits" },
  { key: "fire-helmet", group: "ppe", nameZh: "消防头盔", nameEn: "Fire Helmets" },
  { key: "fire-gloves", group: "ppe", nameZh: "消防手套", nameEn: "Fire Gloves" },
  { key: "fire-boots", group: "ppe", nameZh: "消防靴", nameEn: "Fire Boots" },

  // 2 呼吸防护（第一刀按供气式 vs 过滤式：整机/供气系统/面罩/压缩机在前，过滤式在后）
  { key: "scba", group: "resp", nameZh: "正压式空气呼吸器", nameEn: "SCBA" },
  { key: "air-supply-system", group: "resp", nameZh: "供气系统", nameEn: "Air Supply Systems" },
  { key: "scba-mask", group: "resp", nameZh: "空气呼吸器面罩", nameEn: "SCBA Facepieces" },
  { key: "breathing-air-compressor", group: "resp", nameZh: "呼吸空气压缩机", nameEn: "Breathing Air Compressors" },
  { key: "particulate-mask", group: "resp", nameZh: "防颗粒物口罩", nameEn: "Particulate Respirators" },
  { key: "half-mask", group: "resp", nameZh: "半面罩", nameEn: "Half Masks" },
  { key: "full-face-mask", group: "resp", nameZh: "全面罩", nameEn: "Full Face Masks" },
  { key: "filters", group: "resp", nameZh: "滤毒盒/滤棉", nameEn: "Filters and Cartridges" },
  { key: "powered-air", group: "resp", nameZh: "动力送风/长管呼吸器", nameEn: "Powered Air / Supplied Air" },

  // 3 灭火装备（已有锂电/D 类，常规基础线为选型询价空类目）
  { key: "fire-extinguisher", group: "ext", nameZh: "灭火器", nameEn: "Fire Extinguishers",
    scopeZh: "干粉、二氧化碳、水基等常规灭火器及推车式灭火器，按场所火灾类型与保护面积配置。",
    scopeEn: "Dry-powder, CO2 and water-based extinguishers, including wheeled units, matched to fire class and protected area.",
    selectionZh: "先定火灾类型与危险等级；再定规格与配置点位；灭火器属 CCC 强制认证产品，型号证书须逐款核对；充装与年检周期一并规划",
    selectionEn: "Start from fire class and hazard level; then size and placement; extinguishers require CCC certification verified per model; plan refilling and annual inspection together" },
  { key: "lithium-extinguishing", group: "ext", nameZh: "锂电池专用灭火装置", nameEn: "Lithium-Battery Extinguishing" },
  { key: "class-d-extinguisher", group: "ext", nameZh: "D类金属火灾灭火器", nameEn: "Class D Extinguishers" },
  { key: "hose-nozzle", group: "ext", nameZh: "水带/水枪/接口", nameEn: "Hose, Nozzles and Couplings",
    scopeZh: "消防水带、直流/喷雾水枪、接口与分水器等供水附件，按口径与工作压力成套配置。",
    scopeEn: "Fire hose, straight-stream and fog nozzles, couplings and distributors, specified by diameter and working pressure.",
    selectionZh: "口径与接口制式须与现有装备统一；水带按工作压力与长度选型；水枪按流量与射程选型；成套清单比单件询价更不易漏项",
    selectionEn: "Match diameter and coupling type to existing equipment; hose by working pressure and length; nozzles by flow and reach; quote as a set to avoid missing items" },
  { key: "pump-cannon", group: "ext", nameZh: "消防泵与炮", nameEn: "Fire Pumps and Monitors",
    scopeZh: "手抬机动泵、消防水炮与泡沫炮等供水供液装备，适用于消防站、企业专职队与园区消防配置。",
    scopeEn: "Portable pumps, water monitors and foam monitors for fire stations, enterprise brigades and industrial parks.",
    selectionZh: "先定流量、扬程/射程与供水条件；动力形式按使用场景选；与水带、水源条件成套核算",
    selectionEn: "Define flow, head/reach and water supply first; choose drive type by scenario; check hose and water source as one system" },
  { key: "foam", group: "ext", nameZh: "泡沫设备与泡沫液", nameEn: "Foam Equipment and Concentrate",
    scopeZh: "泡沫比例混合装置、泡沫枪/炮与泡沫液，适用于油类与化工火灾扑救配置。",
    scopeEn: "Foam proportioners, foam nozzles/monitors and foam concentrate for oil and chemical firefighting.",
    selectionZh: "泡沫液按混合比、抗溶性与环保要求选型；设备与泡沫液须匹配；保质期与储存条件一并确认",
    selectionEn: "Select concentrate by mixing ratio, alcohol resistance and environmental requirements; match equipment to concentrate; confirm shelf life and storage" },

  // 4 抢险救援（已有液压工具，其余为选型询价空类目）
  { key: "hydraulic-rescue-tools", group: "rescue", nameZh: "液压破拆救援工具", nameEn: "Hydraulic Rescue Tools" },
  { key: "powered-rescue-tools", group: "rescue", nameZh: "机动破拆", nameEn: "Powered Rescue Tools",
    scopeZh: "机动切割锯、双轮异向切割锯等机动破拆工具，适用于交通事故、建筑倒塌与抢险救援破拆作业。",
    scopeEn: "Rescue cut-off saws and counter-rotating twin-blade saws for road-traffic, collapse and forcible-entry work.",
    selectionZh: "区分消防救援版与工程版配置；按切割对象（金属/混凝土/复合材料）选锯片与动力；配件与耗材一并询价",
    selectionEn: "Distinguish rescue-rated from construction configurations; match blade and power to the material; include accessories and consumables in the inquiry" },
  { key: "shoring", group: "rescue", nameZh: "顶撑支护", nameEn: "Shoring and Stabilization",
    scopeZh: "顶撑杆、支撑系统与车辆稳定装备，适用于倒塌建筑、沟槽与事故车辆的临时支护。",
    scopeEn: "Shoring struts, support systems and vehicle stabilization for collapsed structures, trenches and accident vehicles.",
    selectionZh: "按荷载与支撑高度选型；成套系统与单件顶撑适用场景不同；与破拆、救生装备按救援流程成套配置",
    selectionEn: "Size by load and support height; systems and single struts suit different scenarios; configure with extrication and lifesaving gear as one workflow" },
  { key: "rope-rescue", group: "rescue", nameZh: "绳索救援", nameEn: "Rope Rescue",
    scopeZh: "救援绳索、安全带、下降与上升器材、滑轮组等绳索救援系统，适用于高空、井下与山地救援。",
    scopeEn: "Ropes, harnesses, descenders, ascenders and pulley systems for high-angle, confined-space and mountain rescue.",
    selectionZh: "按救援系统而非单件选型：绳索、连接件、下降器须成套匹配；承重等级与认证逐款核对；培训与演练需求一并提出",
    selectionEn: "Specify as a system, not single items: rope, connectors and descenders must match; verify load ratings and certification per item; state training needs up front" },
  { key: "lifesaving", group: "rescue", nameZh: "救生器材", nameEn: "Lifesaving Equipment",
    scopeZh: "救生气垫、担架、逃生呼吸器等救生与疏散器材，适用于高层建筑、企业与公共场所应急配置。",
    scopeEn: "Rescue cushions, stretchers and escape respirators for high-rise, enterprise and public-venue emergency provision.",
    selectionZh: "按建筑高度、疏散人数与场景选型；逃生呼吸器属避难逃生类产品，认证须逐款核对；存放点位与演练一并规划",
    selectionEn: "Size by building height, occupant load and scenario; escape respirators require certification verified per model; plan storage points and drills together" },
  { key: "plugging", group: "rescue", nameZh: "堵漏", nameEn: "Leak Sealing",
    scopeZh: "堵漏袋、磁压堵漏、管道封堵等泄漏封堵器材，适用于危化品泄漏与管道破损的应急处置。",
    scopeEn: "Sealing bags, magnetic patches and pipe plugs for hazardous-material leaks and damaged pipelines.",
    selectionZh: "按泄漏介质、压力与破口形态选型；与防护服、呼吸防护、洗消装备按危化处置流程成套配置",
    selectionEn: "Match to medium, pressure and breach shape; configure with protective suits, respiratory protection and decontamination as one hazmat workflow" },

  // 5 侦检搜救·通信照明（已有气体/火焰检测，其余为选型询价空类目）
  { key: "gas-detector", group: "detect", nameZh: "气体探测报警", nameEn: "Gas Detection",
    scopeZh: "固定式与便携式气体探测报警装备，适用于工业场所可燃/有毒气体监测与个人气体防护。",
    scopeEn: "Fixed and portable gas detection and alarm equipment for combustible/toxic gas monitoring and personal gas protection in industrial facilities.",
    selectionZh: "固定式按点位与联动要求选型，便携式按气体组合与采样方式选型；可燃气体探测报警供货前逐款核对 CCC 证书",
    selectionEn: "Fixed units by monitoring points and alarm integration, portables by gas combination and sampling method; verify CCC certificates per unit for combustible-gas detection" },
  { key: "flame-detector", group: "detect", nameZh: "火焰探测器", nameEn: "Flame Detectors" },
  { key: "thermal-imaging", group: "detect", nameZh: "热成像", nameEn: "Thermal Imaging",
    scopeZh: "消防热像仪，适用于火场搜救、火点定位与余火排查。",
    scopeEn: "Fire-service thermal imaging cameras for search and rescue, fire location and overhaul.",
    selectionZh: "按分辨率、测温范围与防护等级选型；佩戴/手持形式按作战习惯定；电池与充电配置一并询价",
    selectionEn: "Choose by resolution, temperature range and ingress protection; handheld or helmet-mounted by operating habit; include batteries and chargers" },
  { key: "life-detection", group: "detect", nameZh: "生命探测/侦检", nameEn: "Life Detection and Recon",
    scopeZh: "搜救摄像机、生命探测与放射/水质/气象等侦检装备，适用于倒塌搜救与危化现场侦检。",
    scopeEn: "Search cameras, life detectors and radiation/water/weather recon instruments for collapse search and hazmat recon.",
    selectionZh: "按搜救场景（倒塌/水域/危化）选探测原理；检测报告与校准服务一并确认；与通信指挥装备成套考虑",
    selectionEn: "Match detection principle to scenario (collapse, water, hazmat); confirm test reports and calibration service; consider command communications together" },
  { key: "lighting-ventilation", group: "detect", nameZh: "照明排烟", nameEn: "Lighting and Ventilation",
    scopeZh: "移动照明、区域照明与排烟机，适用于火场、夜间救援与地下空间作业。",
    scopeEn: "Portable and area lighting plus smoke ventilators for firegrounds, night rescue and below-grade work.",
    selectionZh: "照明按亮度、续航与防爆要求选型；排烟机按风量与动力形式选型；地下/有限空间场景先说清",
    selectionEn: "Lighting by output, runtime and explosion-proof needs; ventilators by airflow and drive type; state below-grade or confined-space use up front" },
  { key: "communications", group: "detect", nameZh: "通信指挥", nameEn: "Communications and Command",
    scopeZh: "消防通信电台、指挥与配件系统，按队伍规模与覆盖范围做系统选型询价。",
    scopeEn: "Fire-service radios, command systems and accessories, specified as a system by team size and coverage.",
    selectionZh: "频段与制式须与当地消防通信规划一致；按系统询价（终端、基站、配件）；防爆与防护等级按场景定",
    selectionEn: "Band and standard must match local fire-communications planning; quote as a system (terminals, repeaters, accessories); set explosion-proof and IP ratings by scenario" },

  // 6 洗消与危化处置（选型询价空类目）
  { key: "transfer", group: "decon", nameZh: "输转", nameEn: "Transfer Equipment",
    scopeZh: "危化液体输转泵、软管与收集容器，适用于泄漏液体的转移与回收处置。",
    scopeEn: "Hazardous-liquid transfer pumps, hoses and collection containers for spill transfer and recovery.",
    selectionZh: "按介质相容性、流量与防爆要求选型；与堵漏、围堵、洗消按处置流程成套配置",
    selectionEn: "Match media compatibility, flow and explosion-proof needs; configure with sealing, containment and decontamination as one workflow" },
  { key: "decontamination", group: "decon", nameZh: "洗消帐篷/淋浴/洗消剂", nameEn: "Decontamination",
    scopeZh: "洗消帐篷、洗消淋浴与洗消剂，适用于危化事故现场的人员与装备洗消。",
    scopeEn: "Decontamination tents, showers and agents for personnel and equipment at hazmat incidents.",
    selectionZh: "按洗消人数、展开速度与供水条件选型；洗消剂按污染物类型选；废水收集一并规划",
    selectionEn: "Size by throughput, setup speed and water supply; match agents to contaminant; plan wastewater collection together" },
  { key: "containment", group: "decon", nameZh: "危化围堵收集", nameEn: "Hazmat Containment",
    scopeZh: "围堵堤、吸附材料与收集容器，适用于泄漏扩散控制与污染物收集。",
    scopeEn: "Berms, absorbents and collection containers for spill control and pollutant recovery.",
    selectionZh: "按泄漏量、介质与地面条件选型；吸附材料为耗材，储备量与更换周期一并询价",
    selectionEn: "Size by spill volume, medium and surface; absorbents are consumables — quote reserve stock and replacement cycle together" },

  // 7 特殊场景救援（选型询价空类目）
  { key: "water-rescue", group: "special", nameZh: "水域救援", nameEn: "Water Rescue",
    scopeZh: "救生衣、干式救援服、水面救援装备，适用于江河、湖泊与城市内涝救援配置。",
    scopeEn: "Life jackets, dry rescue suits and surface-water rescue gear for rivers, lakes and urban flooding.",
    selectionZh: "按水域类型与水温选防护等级；浮力等级与认证逐款核对；与绳索、通信装备成套配置",
    selectionEn: "Match protection level to water type and temperature; verify buoyancy ratings and certification per item; configure with rope and communications gear" },
  { key: "forest-fire", group: "special", nameZh: "森林消防", nameEn: "Forest Firefighting",
    scopeZh: "风力灭火机、森林消防泵与单兵装备，适用于林区与草原火灾扑救配置。",
    scopeEn: "Fire blowers, forest pumps and personal gear for forest and grassland firefighting.",
    selectionZh: "按地形、水源距离与队伍规模选型；单兵防护与通信一并配置；季节性储备提前询价",
    selectionEn: "Size by terrain, water distance and team scale; include personal protection and communications; inquire ahead for seasonal stock" },

  // 8 车辆与智能装备（方案型选型询价）
  { key: "fire-vehicle", group: "vehicle", nameZh: "消防车", nameEn: "Fire Vehicles",
    scopeZh: "水罐/泡沫消防车、举高消防车等整车，按辖区风险与站点配置做方案型选型询价。",
    scopeEn: "Water/foam tenders and aerial apparatus, specified as a project inquiry by district risk and station provision.",
    selectionZh: "先定车型用途、载水/载液量与举高高度；底盘与上装配置逐项确认；交付、培训与售后条款在询价时一并提出",
    selectionEn: "Define vehicle role, tank capacity and aerial height first; confirm chassis and body configuration item by item; raise delivery, training and after-sales terms in the inquiry" },
  { key: "robot-drone", group: "vehicle", nameZh: "消防机器人/无人机", nameEn: "Fire Robots and Drones",
    scopeZh: "消防灭火/侦察机器人与热像侦察无人机，适用于高危火场侦察与灭火辅助。",
    scopeEn: "Firefighting/recon robots and thermal drones for high-risk fireground reconnaissance and suppression support.",
    selectionZh: "按任务（侦察/灭火/排烟）选平台；续航、遥控距离与载荷逐项核对；操作培训与维保一并询价",
    selectionEn: "Choose platform by mission (recon, suppression, ventilation); verify endurance, control range and payload; include operator training and maintenance" },

  // 9 固定灭火与建筑消防（工程边界，产品询价与转介）
  { key: "fixed-suppression", group: "fixed", nameZh: "气体/细水雾/厨房/储能灭火", nameEn: "Fixed Suppression Systems",
    scopeZh: "气体灭火、细水雾、厨房灭火与储能灭火系统产品，按保护对象做产品选型询价；设计、施工与验收须由具备相应资质的单位承担。",
    scopeEn: "Gas, water-mist, kitchen and energy-storage suppression products, quoted by protected asset; design, installation and acceptance require qualified contractors.",
    selectionZh: "先定保护对象与灭火介质适用性；产品认证逐款核对；工程实施资质与验收路径在询价时先说清",
    selectionEn: "Define the protected asset and agent suitability first; verify product certification per model; clarify installation qualification and acceptance route up front" },
  { key: "alarm-lighting", group: "fixed", nameZh: "报警与应急照明疏散", nameEn: "Alarm and Emergency Lighting",
    scopeZh: "火灾报警、应急照明与疏散指示产品，按建筑类型与点位清单做产品询价。",
    scopeEn: "Fire alarm, emergency lighting and exit-signage products, quoted by building type and device schedule.",
    selectionZh: "报警与应急照明疏散属 CCC 相关产品，型号证书逐款核对；按点位清单询价不易漏项",
    selectionEn: "Alarm and emergency-lighting products fall under CCC-related rules — verify certification per model; quote from a device schedule to avoid gaps" },

  // 10 工业安全 PPE（按防护部位分）
  { key: "hearing-earmuff", group: "ind", nameZh: "听力防护-耳罩", nameEn: "Hearing - Earmuffs" },
  { key: "hearing-earplug", group: "ind", nameZh: "听力防护-耳塞", nameEn: "Hearing - Earplugs" },
  { key: "eye-glasses", group: "ind", nameZh: "眼面防护-防护眼镜", nameEn: "Eye - Safety Glasses" },
  { key: "eye-goggles", group: "ind", nameZh: "眼面防护-护目镜/眼罩", nameEn: "Eye - Goggles" },
  { key: "hand-chemical-gloves", group: "ind", nameZh: "手部防护-防化手套", nameEn: "Hand - Chemical Gloves" },
  { key: "fall-harness", group: "ind", nameZh: "坠落防护-全身式安全带", nameEn: "Fall - Full Body Harnesses" },
  { key: "fall-srl", group: "ind", nameZh: "坠落防护-速差自控器", nameEn: "Fall - Self-Retracting Lifelines" },
  { key: "foot-safety-shoes", group: "ind", nameZh: "足部防护-安全鞋靴", nameEn: "Foot - Safety Footwear" },
  { key: "head-safety-helmet", group: "ind", nameZh: "头部防护-安全帽", nameEn: "Head - Safety Helmets" }
]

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
  20: "fire-helmet",
  21: "fire-helmet",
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

/** 旧子类 key 兼容：2026-12-23 前消防服装下的头盔子类并入个人防护的消防头盔。 */
export const LEGACY_SUBCATEGORY_ALIASES: Record<string, string> = {
  "wear-helmet": "fire-helmet"
};

export function resolveSubcategoryKey(key: string | undefined): string {
  if (!key) return "";
  return LEGACY_SUBCATEGORY_ALIASES[key] || key;
}

/** 产品的二级子类 key：种子读字段，服务器产品读 id 映射表，都没有则为空。 */
export function productSubcategoryKey(
  product: Pick<ProductRecord, "id" | "subcategoryKey">
): string {
  return resolveSubcategoryKey(
    product.subcategoryKey || SERVER_PRODUCT_SUBCATEGORY[product.id] || ""
  );
}

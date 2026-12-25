// da-fire 首批 12 个选型询价位（2026-12-25 Alex 选定 A 方案：抢险救援 6 位 + 灭火装备 6 位）。
// 选型位不是具体产品：不写品牌、型号与参数数值，只写适用场景、
// 选型时需确认的关键参数口径（参数项名称 + 口径说明）与询价入口。
// 有真实货源型号后，再逐位升级成产品详情页；在此之前不放未授权品牌图、不用 AI 图冒充产品图。
// 英文与现有空类目选型页同一口径：只译品类与口径说明，不新编英文参数。

export type SelectionParam = {
  nameZh: string;
  noteZh: string;
  nameEn: string;
  noteEn: string;
};

export type SelectionSlot = {
  slug: string;
  /** 所属一级大类 key（与 DISPLAY_GROUPS 的 key 对应）。 */
  group: "rescue" | "ext";
  nameZh: string;
  nameEn: string;
  /** 适用场景（只写品类事实）。 */
  scenarioZh: string;
  scenarioEn: string;
  /** 关键参数口径：参数项名称 + 口径说明，不写死数值。 */
  params: SelectionParam[];
  /** 资质/合规备注（如灭火器 CCC、泡沫 PFAS），无则省略。 */
  noteZh?: string;
  noteEn?: string;
  /** 关联的现有二级子类 key：该子类已有产品时，选型页下方列出在售款供参考。 */
  subcategoryKey?: string;
};

export const SELECTION_SLOTS: SelectionSlot[] = [
  // ---- 抢险救援 6 位 ----
  {
    slug: "hydraulic-rescue-set",
    group: "rescue",
    nameZh: "液压破拆成套（剪切/扩张/顶杆）",
    nameEn: "Hydraulic Rescue Sets (Cutter / Spreader / Ram)",
    scenarioZh:
      "交通事故车辆破拆、建筑倒塌与抢险救援的剪切、扩张与顶撑作业。站内已有液压破拆工具在售，本选型位按剪切、扩张、顶杆成套配置询价，避免单件采购漏项。",
    scenarioEn:
      "Cutting, spreading and ramming for road-traffic extrication, collapse and technical rescue. Individual hydraulic tools are already listed; this slot quotes cutter, spreader and ram as a matched set.",
    params: [
      { nameZh: "成套构成", noteZh: "剪切、扩张、顶杆（及多功能钳）按救援流程配齐，单件与成套分别报价口径", nameEn: "Set composition", noteEn: "Cutter, spreader and ram (plus combi-tool) matched to the rescue workflow; quote set and single tools separately" },
      { nameZh: "动力形式", noteZh: "手动泵、机动泵或电池动力，按出动方式与作业时长选", nameEn: "Power source", noteEn: "Hand pump, engine pump or battery, chosen by deployment style and operating duration" },
      { nameZh: "接口与油管兼容", noteZh: "工具、泵与油管的接口制式须成套统一，与现有装备混用时先核对", nameEn: "Couplings and hoses", noteEn: "Tool, pump and hose couplings must match as a set; verify before mixing with existing equipment" },
      { nameZh: "作业对象", noteZh: "车辆结构件、建筑构件等被破拆对象的材质与厚度范围，决定工具等级口径", nameEn: "Workpiece", noteEn: "Material and thickness range of vehicle or structural members sets the tool class" },
      { nameZh: "配件与维护", noteZh: "备用刀头、密封件、液压油与定期检测服务一并询价", nameEn: "Accessories and service", noteEn: "Include spare blades, seals, hydraulic fluid and periodic testing in the inquiry" }
    ],
    subcategoryKey: "hydraulic-rescue-tools"
  },
  {
    slug: "powered-cutting-saw",
    group: "rescue",
    nameZh: "机动破拆（消防版无齿锯）",
    nameEn: "Powered Rescue Cutting Saws",
    scenarioZh:
      "交通事故、建筑倒塌与抢险救援中的机动切割破拆。按消防救援版配置选型，与工程版切割锯的防护与配件口径不同，询价时先说清用途。",
    scenarioEn:
      "Powered cutting for road-traffic, collapse and forcible-entry rescue. Specify the fire-rescue configuration; guarding and accessory scope differ from construction cut-off saws.",
    params: [
      { nameZh: "切割对象", noteZh: "金属、混凝土或复合材料，决定锯片类型与动力等级口径", nameEn: "Material to cut", noteEn: "Metal, concrete or composites determine blade type and power class" },
      { nameZh: "动力形式", noteZh: "燃油或电池动力，按作业环境通风与续航要求选", nameEn: "Power source", noteEn: "Petrol or battery, chosen by ventilation and runtime needs" },
      { nameZh: "锯片规格口径", noteZh: "锯片直径与切割深度按被切割对象厚度核对，不预设数值", nameEn: "Blade size", noteEn: "Blade diameter and cutting depth checked against workpiece thickness; no preset values" },
      { nameZh: "防护与配件", noteZh: "护目、听力防护、备用锯片与燃料/电池配置一并询价", nameEn: "Protection and accessories", noteEn: "Include eye/hearing protection, spare blades and fuel or battery provision" }
    ],
    subcategoryKey: "powered-rescue-tools"
  },
  {
    slug: "shoring-stabilization",
    group: "rescue",
    nameZh: "顶撑支护",
    nameEn: "Shoring and Stabilization",
    scenarioZh:
      "倒塌建筑、沟槽与事故车辆的临时顶撑与稳定支护，为破拆和救生作业留出安全空间。按救援流程与破拆、救生装备成套配置。",
    scenarioEn:
      "Temporary shoring and stabilization for collapsed structures, trenches and accident vehicles, creating safe working space for extrication and lifesaving.",
    params: [
      { nameZh: "荷载口径", noteZh: "被支撑对象的荷载等级决定顶撑杆与支撑系统选型，询价时说明场景", nameEn: "Load class", noteEn: "Load of the supported object sets strut and system selection; describe the scenario" },
      { nameZh: "支撑高度范围", noteZh: "按作业空间高度核对顶撑行程口径，单件与成套系统分别确认", nameEn: "Support height", noteEn: "Check strut stroke against working height; confirm single struts versus full systems" },
      { nameZh: "底座与顶头形式", noteZh: "按地面与被支撑面形态选底座、顶头与连接件", nameEn: "Bases and heads", noteEn: "Match bases, heads and connectors to ground and bearing surfaces" },
      { nameZh: "成套件数", noteZh: "按单点支护或多点系统估算件数，与破拆、救生装备一并成套询价", nameEn: "Set size", noteEn: "Estimate pieces for single-point or multi-point systems; quote with extrication and lifesaving gear" }
    ],
    subcategoryKey: "shoring"
  },
  {
    slug: "rope-rescue-system",
    group: "rescue",
    nameZh: "绳索救援（主锁/下降器/安全带成套）",
    nameEn: "Rope Rescue Systems (Connectors / Descenders / Harnesses)",
    scenarioZh:
      "高空、井下与山地救援的绳索系统：救援绳索、主锁等连接件、下降器与安全带成套匹配。按系统选型，不按单件拼凑。",
    scenarioEn:
      "Rope systems for high-angle, confined-space and mountain rescue: rope, main connectors, descenders and harnesses matched as one system, not assembled piecemeal.",
    params: [
      { nameZh: "系统构成", noteZh: "绳索、主锁/连接件、下降器、安全带与滑轮组按救援科目配齐", nameEn: "System composition", noteEn: "Rope, connectors, descenders, harnesses and pulleys matched to the rescue discipline" },
      { nameZh: "绳索规格口径", noteZh: "绳径与绳长按下降器适配与作业高度核对，静力/动力绳用途先分清", nameEn: "Rope specification", noteEn: "Diameter and length checked against descender fit and working height; separate static from dynamic rope use" },
      { nameZh: "承重等级口径", noteZh: "连接件与下降器的承重等级逐款核对，不以单件参数代替系统等级", nameEn: "Load ratings", noteEn: "Verify connector and descender ratings per item; system rating is not a single component's rating" },
      { nameZh: "认证与培训", noteZh: "产品认证逐款核对；培训与演练需求在询价时一并提出", nameEn: "Certification and training", noteEn: "Verify certification per item; state training and drill needs in the inquiry" }
    ],
    subcategoryKey: "rope-rescue"
  },
  {
    slug: "lifesaving-equipment",
    group: "rescue",
    nameZh: "救生器材",
    nameEn: "Lifesaving Equipment",
    scenarioZh:
      "救生气垫、担架、逃生呼吸器等救生与疏散器材，适用于高层建筑、企业与公共场所的应急配置与疏散演练。",
    scenarioEn:
      "Rescue cushions, stretchers and escape respirators for high-rise, enterprise and public-venue emergency provision and evacuation drills.",
    params: [
      { nameZh: "器材类型", noteZh: "救生气垫、担架、逃生呼吸器按疏散方式分别选型", nameEn: "Equipment type", noteEn: "Cushions, stretchers and escape respirators selected by evacuation method" },
      { nameZh: "建筑与人数口径", noteZh: "建筑高度、疏散人数与存放点位决定配置数量口径", nameEn: "Building and occupant load", noteEn: "Building height, occupant numbers and storage points set quantities" },
      { nameZh: "使用条件", noteZh: "展开空间、地面条件与操作人数在询价时说清", nameEn: "Deployment conditions", noteEn: "State setup space, ground conditions and crew size in the inquiry" },
      { nameZh: "演练与维护", noteZh: "存放、定期检查与演练安排一并规划", nameEn: "Drills and upkeep", noteEn: "Plan storage, periodic checks and drills together" }
    ],
    noteZh: "逃生呼吸器属避难逃生类产品，具体型号供货前逐款核对认证。",
    noteEn: "Escape respirators are evacuation products; verify certification per model before supply.",
    subcategoryKey: "lifesaving"
  },
  {
    slug: "leak-sealing",
    group: "rescue",
    nameZh: "堵漏器材",
    nameEn: "Leak Sealing Equipment",
    scenarioZh:
      "堵漏袋、磁压堵漏、管道封堵等泄漏封堵器材，适用于危化品泄漏与管道破损的应急处置，与防护、呼吸、洗消装备按危化流程成套。",
    scenarioEn:
      "Sealing bags, magnetic patches and pipe plugs for hazardous-material leaks and damaged pipelines, configured with protective, respiratory and decontamination gear as one hazmat workflow.",
    params: [
      { nameZh: "泄漏介质", noteZh: "介质化学性质决定堵漏材料相容性，询价时先说明介质", nameEn: "Leaking medium", noteEn: "Chemical nature of the medium sets material compatibility; state it first" },
      { nameZh: "压力口径", noteZh: "泄漏点压力等级决定封堵方式与器材等级口径", nameEn: "Pressure class", noteEn: "Pressure at the leak sets the sealing method and equipment class" },
      { nameZh: "破口形态", noteZh: "裂缝、孔洞、法兰或管道破损，形态不同选型不同", nameEn: "Breach shape", noteEn: "Cracks, holes, flanges and pipe damage each call for different kit" },
      { nameZh: "配套处置装备", noteZh: "防护服、呼吸防护、围堵收集与洗消按处置流程一并询价", nameEn: "Supporting equipment", noteEn: "Quote suits, respiratory protection, containment and decontamination together" }
    ],
    subcategoryKey: "plugging"
  },

  // ---- 灭火装备 6 位 ----
  {
    slug: "dry-powder-extinguisher",
    group: "ext",
    nameZh: "干粉灭火器",
    nameEn: "Dry-Powder Fire Extinguishers",
    scenarioZh:
      "常规场所初起火灾扑救的手提式与推车式干粉灭火器，按场所火灾类型、危险等级与保护面积配置点位。",
    scenarioEn:
      "Portable and wheeled dry-powder extinguishers for incipient fires, placed by fire class, hazard level and protected area.",
    params: [
      { nameZh: "火灾类型与危险等级", noteZh: "先定场所火灾类型与危险等级，再定灭火器类型与规格口径", nameEn: "Fire class and hazard level", noteEn: "Define fire class and hazard level before extinguisher type and size" },
      { nameZh: "规格与形式", noteZh: "手提式或推车式、充装量规格按保护面积与点位核对", nameEn: "Size and format", noteEn: "Portable or wheeled, charge size checked against protected area and placement" },
      { nameZh: "配置点位与数量", noteZh: "按保护面积与步行距离口径估算点位，成批配置一并询价", nameEn: "Placement and quantity", noteEn: "Estimate points by protected area and travel distance; quote batches together" },
      { nameZh: "年检与充装", noteZh: "年检、充装与报废周期一并规划，避免只买不管", nameEn: "Inspection and refilling", noteEn: "Plan annual inspection, refilling and retirement together" }
    ],
    noteZh: "灭火器属 CCC 强制认证产品：具体型号供货前核 CCC 证书型号一致性，证书资料可向销售索取。",
    noteEn: "Extinguishers require CCC certification: verify certificate-to-model consistency before supply; certificates available from sales.",
    subcategoryKey: "fire-extinguisher"
  },
  {
    slug: "co2-extinguisher",
    group: "ext",
    nameZh: "二氧化碳灭火器",
    nameEn: "CO2 Fire Extinguishers",
    scenarioZh:
      "配电、机房与精密设备等场所的初起火灾扑救配置，选型时同时考虑灭火后残留与人员安全口径。",
    scenarioEn:
      "Incipient-fire provision for electrical rooms, data rooms and precision equipment, weighing residue and personnel safety in selection.",
    params: [
      { nameZh: "保护对象", noteZh: "电气设备、机房或精密仪器，对象不同规格口径不同", nameEn: "Protected asset", noteEn: "Electrical gear, data rooms or precision instruments each set a different size scope" },
      { nameZh: "规格与形式", noteZh: "手提式或推车式、充装量规格按保护面积核对", nameEn: "Size and format", noteEn: "Portable or wheeled, charge size checked against protected area" },
      { nameZh: "通风与人员安全", noteZh: "密闭空间使用须考虑通风与人员撤离口径，询价时说明场所条件", nameEn: "Ventilation and safety", noteEn: "Enclosed-space use needs ventilation and evacuation considered; state venue conditions" },
      { nameZh: "年检与充装", noteZh: "称重检查、充装与报废周期一并规划", nameEn: "Inspection and refilling", noteEn: "Plan weight checks, refilling and retirement together" }
    ],
    noteZh: "灭火器属 CCC 强制认证产品：具体型号供货前核 CCC 证书型号一致性，证书资料可向销售索取。",
    noteEn: "Extinguishers require CCC certification: verify certificate-to-model consistency before supply; certificates available from sales.",
    subcategoryKey: "fire-extinguisher"
  },
  {
    slug: "water-based-extinguisher",
    group: "ext",
    nameZh: "水基灭火器",
    nameEn: "Water-Based Fire Extinguishers",
    scenarioZh:
      "办公、商业与公共场所的初起火灾扑救配置，按场所火灾类型核对适用性后选型，寒冷地区另核抗冻口径。",
    scenarioEn:
      "Incipient-fire provision for offices, retail and public venues, selected after checking suitability for the venue's fire classes; cold regions also check freeze protection.",
    params: [
      { nameZh: "火灾类型适用性", noteZh: "先核对场所火灾类型与水基灭火剂适用范围，再定规格口径", nameEn: "Fire-class suitability", noteEn: "Check venue fire classes against water-based agent suitability before sizing" },
      { nameZh: "规格与形式", noteZh: "手提式或推车式、充装量规格按保护面积与点位核对", nameEn: "Size and format", noteEn: "Portable or wheeled, charge size checked against protected area and placement" },
      { nameZh: "抗冻口径", noteZh: "低温存放场所核对灭火剂抗冻性能口径", nameEn: "Freeze protection", noteEn: "Check agent freeze resistance for cold storage locations" },
      { nameZh: "年检与充装", noteZh: "年检、充装与报废周期一并规划", nameEn: "Inspection and refilling", noteEn: "Plan annual inspection, refilling and retirement together" }
    ],
    noteZh: "灭火器属 CCC 强制认证产品：具体型号供货前核 CCC 证书型号一致性，证书资料可向销售索取。",
    noteEn: "Extinguishers require CCC certification: verify certificate-to-model consistency before supply; certificates available from sales.",
    subcategoryKey: "fire-extinguisher"
  },
  {
    slug: "fire-hose",
    group: "ext",
    nameZh: "消防水带",
    nameEn: "Fire Hose",
    scenarioZh:
      "消防站、企业专职队与园区消防的供水水带，按口径、工作压力与长度成套配置，与水枪、接口制式统一。",
    scenarioEn:
      "Water-supply hose for fire stations, enterprise brigades and industrial parks, specified by diameter, working pressure and length, matched to nozzle and coupling standards.",
    params: [
      { nameZh: "口径", noteZh: "水带口径须与消火栓、水枪和接口口径统一，询价时报现有装备口径", nameEn: "Diameter", noteEn: "Match hydrant, nozzle and coupling diameters; state existing equipment sizes" },
      { nameZh: "工作压力口径", noteZh: "按供水压力与使用场景核对水带压力等级口径", nameEn: "Working pressure", noteEn: "Check hose pressure class against supply pressure and scenario" },
      { nameZh: "长度与盘数", noteZh: "单盘长度与总盘数按供水距离估算，备用盘一并计入", nameEn: "Length and quantity", noteEn: "Estimate length per coil and coil count from supply distance, including spares" },
      { nameZh: "内衬与接口", noteZh: "内衬材质口径与接口制式在询价时确认，避免到货不匹配", nameEn: "Lining and couplings", noteEn: "Confirm lining material scope and coupling type to avoid mismatch on delivery" }
    ],
    subcategoryKey: "hose-nozzle"
  },
  {
    slug: "nozzle-coupling",
    group: "ext",
    nameZh: "水枪/接口",
    nameEn: "Nozzles and Couplings",
    scenarioZh:
      "直流/喷雾水枪、接口与分水器等供水附件，与水带按口径和接口制式成套配置，成套清单比单件询价更不易漏项。",
    scenarioEn:
      "Straight-stream and fog nozzles, couplings and distributors, configured with hose by diameter and coupling standard; a set list avoids missing items.",
    params: [
      { nameZh: "水枪形式", noteZh: "直流、喷雾或多功能水枪，按灭火与冷却需求选", nameEn: "Nozzle type", noteEn: "Straight-stream, fog or multi-function, chosen by suppression and cooling needs" },
      { nameZh: "流量与射程口径", noteZh: "按供水条件与作业距离核对流量、射程口径，不预设数值", nameEn: "Flow and reach", noteEn: "Check flow and reach against water supply and working distance; no preset values" },
      { nameZh: "接口制式与口径", noteZh: "接口制式和口径须与现有水带、消火栓统一，异制式转换接口一并询价", nameEn: "Coupling standard and size", noteEn: "Match existing hose and hydrants; include adapters for mixed standards" },
      { nameZh: "分水器与附件", noteZh: "分水器、集水器等附件按供水线路成套清单询价", nameEn: "Distributors and accessories", noteEn: "Quote distributors and collectors as part of the water-supply set" }
    ],
    subcategoryKey: "hose-nozzle"
  },
  {
    slug: "foam-equipment-concentrate",
    group: "ext",
    nameZh: "泡沫设备与泡沫液",
    nameEn: "Foam Equipment and Concentrate",
    scenarioZh:
      "泡沫比例混合装置、泡沫枪/炮与泡沫液，适用于油类与化工火灾扑救配置，设备与泡沫液须成套匹配。",
    scenarioEn:
      "Foam proportioners, foam nozzles/monitors and foam concentrate for oil and chemical firefighting; equipment and concentrate must be matched as a set.",
    params: [
      { nameZh: "混合比口径", noteZh: "泡沫液混合比须与比例混合装置匹配，询价时成套确认", nameEn: "Mixing ratio", noteEn: "Concentrate ratio must match the proportioner; confirm as a set" },
      { nameZh: "抗溶性", noteZh: "极性溶剂火灾场景核对泡沫液抗溶性能口径", nameEn: "Alcohol resistance", noteEn: "Check alcohol-resistant performance for polar-solvent fire scenarios" },
      { nameZh: "环保合规", noteZh: "无氟/PFAS 合规口径在询价时明确，环保要求高的场所优先确认", nameEn: "Environmental compliance", noteEn: "State fluorine-free / PFAS compliance requirements up front, especially for sensitive sites" },
      { nameZh: "保质期与储存", noteZh: "泡沫液保质期、储存温度与储备量一并规划，过期更换周期计入", nameEn: "Shelf life and storage", noteEn: "Plan shelf life, storage temperature and reserve stock, including replacement cycles" },
      { nameZh: "设备形式", noteZh: "比例混合装置、泡沫枪/炮按流量与供液方式选型", nameEn: "Equipment type", noteEn: "Proportioners and foam nozzles/monitors sized by flow and supply method" }
    ],
    noteZh: "泡沫液选型须标明混合比、无氟/PFAS 合规口径与保质期，设备与泡沫液成套核对后再报价。",
    noteEn: "Foam concentrate selection states mixing ratio, fluorine-free / PFAS compliance and shelf life; equipment and concentrate are checked as a set before quoting.",
    subcategoryKey: "foam"
  }
];

export function selectionSlotBySlug(slug: string): SelectionSlot | undefined {
  return SELECTION_SLOTS.find((slot) => slot.slug === slug);
}

export function selectionSlotsForGroup(groupKey: string): SelectionSlot[] {
  return SELECTION_SLOTS.filter((slot) => slot.group === groupKey);
}

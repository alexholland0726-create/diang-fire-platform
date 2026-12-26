// da-fire 选型询价位：首批 12 位（2026-12-25，抢险救援 6 位 + 灭火装备 6 位）
// + 第二批 9 位（2026-12-26 Alex 选定 B 方案：洗消 3 位 + 特殊场景 2 位 +
// 车辆与智能 2 位 + 固定灭火与建筑消防 2 位）。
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
  group: "rescue" | "ext" | "decon" | "special" | "vehicle" | "fixed";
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
  },

  // ---- 洗消与危化处置 3 位 ----
  {
    slug: "hazmat-transfer",
    group: "decon",
    nameZh: "输转",
    nameEn: "Hazardous-Liquid Transfer",
    scenarioZh:
      "危化液体输转泵、软管与收集容器，适用于泄漏液体的转移、回收与后续处置衔接。与堵漏、围堵收集、防护和洗消装备按危化处置流程成套配置。",
    scenarioEn:
      "Hazardous-liquid transfer pumps, hoses and collection containers for spill transfer, recovery and handover to follow-up disposal, configured with sealing, containment, protective and decontamination gear as one hazmat workflow.",
    params: [
      { nameZh: "泄漏介质", noteZh: "介质化学性质、腐蚀性与黏度决定泵体、密封和软管材料相容性，询价时先说明介质", nameEn: "Medium", noteEn: "Chemical nature, corrosiveness and viscosity set pump, seal and hose compatibility; state the medium first" },
      { nameZh: "流量与扬程口径", noteZh: "按待转移量、输送距离与高差核对流量和扬程口径，不预设数值", nameEn: "Flow and head", noteEn: "Check flow and head against volume, transfer distance and elevation; no preset values" },
      { nameZh: "动力与防爆要求", noteZh: "按现场电源、易燃易爆风险与作业区域要求确认动力形式和防爆口径", nameEn: "Power and explosion protection", noteEn: "Confirm drive type and explosion-proof scope against site power, flammability risk and area requirements" },
      { nameZh: "软管与接口", noteZh: "软管材质、长度和接口制式须与泵、容器及现有装备统一核对", nameEn: "Hoses and couplings", noteEn: "Match hose material, length and couplings to the pump, containers and existing equipment" },
      { nameZh: "收集与转运衔接", noteZh: "收集容器、标识和后续转运处置的衔接要求在询价时一并说明", nameEn: "Collection and handover", noteEn: "State collection-container, labelling and onward-transfer requirements in the inquiry" }
    ],
    subcategoryKey: "transfer"
  },
  {
    slug: "decontamination-system",
    group: "decon",
    nameZh: "洗消帐篷/淋浴/洗消剂",
    nameEn: "Decontamination Tents, Showers and Agents",
    scenarioZh:
      "洗消帐篷、洗消淋浴与洗消剂，适用于危化事故现场的人员与装备洗消。按污染物类型、洗消人数和现场供水条件成套选型。",
    scenarioEn:
      "Decontamination tents, showers and agents for personnel and equipment at hazmat incidents, specified as a set by contaminant type, throughput and site water supply.",
    params: [
      { nameZh: "污染物类型", noteZh: "污染物性质决定洗消剂和洗消流程口径，询价时先说明污染物", nameEn: "Contaminant", noteEn: "Contaminant nature sets agent and process scope; state it first" },
      { nameZh: "洗消对象与人数", noteZh: "人员、防护服或装备分别核对，人数与通过速度决定通道和淋浴配置口径", nameEn: "Subjects and throughput", noteEn: "Separate personnel, suits and equipment; headcount and throughput set lane and shower provision" },
      { nameZh: "展开与场地条件", noteZh: "展开速度、占地、地面条件和出入口动线在询价时说清", nameEn: "Setup and site conditions", noteEn: "State setup speed, footprint, ground conditions and entry/exit flow" },
      { nameZh: "供水与加热", noteZh: "水源、水压、热水和持续供水条件决定淋浴系统配置口径", nameEn: "Water supply and heating", noteEn: "Water source, pressure, hot-water and sustained-supply conditions set the shower configuration" },
      { nameZh: "废水收集", noteZh: "洗消废水的收集、暂存与后续处置衔接一并规划，避免直接排放", nameEn: "Wastewater collection", noteEn: "Plan collection, temporary storage and onward handling of wash water; avoid direct discharge" }
    ],
    subcategoryKey: "decontamination"
  },
  {
    slug: "hazmat-containment-collection",
    group: "decon",
    nameZh: "危化围堵收集",
    nameEn: "Hazmat Containment and Collection",
    scenarioZh:
      "围堵堤、吸附材料与收集容器，适用于泄漏扩散控制、污染物收集和现场清理衔接。与堵漏、输转、防护和洗消装备按处置流程成套配置。",
    scenarioEn:
      "Berms, absorbents and collection containers for spill-spread control, pollutant recovery and site-cleanup handover, configured with sealing, transfer, protective and decontamination gear as one workflow.",
    params: [
      { nameZh: "泄漏介质与量级", noteZh: "介质性质和预计泄漏量决定围堵形式、吸附材料与容器容量口径", nameEn: "Medium and spill scale", noteEn: "Medium and expected spill volume set berm type, absorbent choice and container capacity scope" },
      { nameZh: "地面与排水条件", noteZh: "地面材质、坡度、雨水口和排水路径决定围堵布设口径，询价时说明现场条件", nameEn: "Surface and drainage", noteEn: "Surface, slope, drains and runoff paths set berm layout; describe site conditions" },
      { nameZh: "吸附材料类型", noteZh: "按油类、化学品或通用液体等介质类型核对吸附材料适用性", nameEn: "Absorbent type", noteEn: "Match absorbents to oil, chemical or general-liquid media" },
      { nameZh: "储备与更换周期", noteZh: "吸附材料为耗材，储备量、存放点位和补充更换周期一并询价", nameEn: "Reserve stock and replenishment", noteEn: "Absorbents are consumables; quote reserve stock, storage points and replenishment cycle together" },
      { nameZh: "收集与后续处置", noteZh: "污染吸附物和收集液体的容器、标识与后续处置衔接要求一并说明", nameEn: "Collection and onward handling", noteEn: "State container, labelling and onward-handling requirements for contaminated absorbents and liquids" }
    ],
    subcategoryKey: "containment"
  },

  // ---- 特殊场景救援 2 位 ----
  {
    slug: "water-rescue-equipment",
    group: "special",
    nameZh: "水域救援",
    nameEn: "Water Rescue Equipment",
    scenarioZh:
      "救生衣、干式救援服与水面救援装备，适用于江河、湖泊和城市内涝等水域救援配置。按水域类型、水温与队伍任务成套选型。",
    scenarioEn:
      "Life jackets, dry rescue suits and surface-water rescue gear for rivers, lakes and urban flooding, specified as a set by water type, temperature and team mission.",
    params: [
      { nameZh: "水域类型与水温", noteZh: "静水、流水、洪涝及水温条件决定防护形式和保暖口径", nameEn: "Water type and temperature", noteEn: "Still water, moving water, flooding and water temperature set protection and thermal scope" },
      { nameZh: "浮力与认证口径", noteZh: "救生衣等浮力装备的浮力等级、适用人群与认证逐款核对，不以通用说法代替", nameEn: "Buoyancy and certification", noteEn: "Verify buoyancy rating, intended wearer and certification per item; generic claims are not a substitute" },
      { nameZh: "救援服与个人防护", noteZh: "干式救援服、头盔、手套和鞋靴按入水方式与污染风险成套核对", nameEn: "Suits and personal protection", noteEn: "Match dry suits, helmets, gloves and footwear to entry method and contamination risk" },
      { nameZh: "抛投与水面救援器材", noteZh: "抛绳、救生圈浮具和水面救援器材按岸基、船艇或入水救援方式选型", nameEn: "Throw and surface-rescue gear", noteEn: "Select throw lines, flotation aids and surface gear by shore-based, boat-based or in-water rescue method" },
      { nameZh: "队伍规模与训练", noteZh: "队伍人数、任务分工和训练演练需求决定配置数量与备件口径", nameEn: "Team scale and training", noteEn: "Team size, roles and drill needs set quantities and spares" }
    ],
    noteZh: "浮力装备须逐款核对浮力等级与认证适用范围，询价时请说明使用水域、穿着人群和救援方式。",
    noteEn: "Verify buoyancy rating and certification scope per item; state the water environment, wearers and rescue method in the inquiry.",
    subcategoryKey: "water-rescue"
  },
  {
    slug: "forest-firefighting-equipment",
    group: "special",
    nameZh: "森林消防",
    nameEn: "Forest Firefighting Equipment",
    scenarioZh:
      "风力灭火机、森林消防泵、水带与单兵装备，适用于林区和草原火灾扑救配置。按地形、水源距离与队伍规模成套选型。",
    scenarioEn:
      "Fire blowers, forest pumps, hose and personal gear for forest and grassland firefighting, specified as a set by terrain, water distance and team scale.",
    params: [
      { nameZh: "地形与植被条件", noteZh: "坡度、林木/草原类型和通行条件决定装备形式与携行口径", nameEn: "Terrain and vegetation", noteEn: "Slope, forest or grassland type and access conditions set equipment type and portability scope" },
      { nameZh: "水源距离与供水方式", noteZh: "取水点距离、高差和中继供水需求决定泵、水带与水囊等配置口径", nameEn: "Water distance and supply method", noteEn: "Drafting distance, elevation and relay needs set pump, hose and water-storage provision" },
      { nameZh: "队伍规模与分工", noteZh: "队伍人数、班组分工和持续作业时长决定单兵装备与备件数量口径", nameEn: "Team scale and roles", noteEn: "Headcount, crew roles and operating duration set personal gear and spare quantities" },
      { nameZh: "灭火装备组合", noteZh: "风力灭火、水泵供水和手工扑打工具按火线任务组合，不按单件孤立询价", nameEn: "Suppression mix", noteEn: "Combine blowers, pump water supply and hand tools by fireline task rather than quoting isolated items" },
      { nameZh: "防护、通信与季节储备", noteZh: "单兵防护、通信照明、油料电池和季节性储备提前一并规划", nameEn: "Protection, comms and seasonal stock", noteEn: "Plan personal protection, communications, lighting, fuel/batteries and seasonal stock together" }
    ],
    subcategoryKey: "forest-fire"
  },

  // ---- 车辆与智能装备 2 位（方案型询价） ----
  {
    slug: "fire-vehicles",
    group: "vehicle",
    nameZh: "消防车",
    nameEn: "Fire Vehicles",
    scenarioZh:
      "水罐/泡沫消防车、举高消防车等整车方案型询价，按辖区风险、站点配置和出动任务逐单确认车型与上装配置。不承诺现货与交期。",
    scenarioEn:
      "Project inquiry for water/foam tenders, aerial apparatus and other fire vehicles, with vehicle type and body configuration confirmed per order by district risk, station provision and response mission. No stock or delivery time is promised.",
    params: [
      { nameZh: "车型用途与辖区风险", noteZh: "先定灭火、举高、供水或特种任务用途，并说明辖区建筑、道路与风险对象", nameEn: "Vehicle role and district risk", noteEn: "Define suppression, aerial, water-supply or special mission first, with district buildings, roads and risk profile" },
      { nameZh: "载液与灭火系统口径", noteZh: "载水/载液、泡沫系统和泵浦配置按任务逐项确认，不预设数值", nameEn: "Tank and suppression scope", noteEn: "Confirm water/agent capacity, foam system and pump provision item by item; no preset values" },
      { nameZh: "举高与作业范围", noteZh: "举高类车辆按建筑高度、作业半径和场地条件核对配置口径", nameEn: "Aerial reach and working envelope", noteEn: "For aerials, check configuration against building height, working radius and site conditions" },
      { nameZh: "底盘与上装配置", noteZh: "底盘、上装、器材舱、随车器材和乘员配置逐项列清单确认", nameEn: "Chassis and body configuration", noteEn: "List chassis, body, lockers, carried equipment and crew provision item by item" },
      { nameZh: "交付、培训与售后", noteZh: "交付地点、验收方式、操作培训、质保与售后响应条款逐单确认", nameEn: "Delivery, training and after-sales", noteEn: "Confirm delivery location, acceptance, operator training, warranty and service response per order" }
    ],
    noteZh: "消防车为方案型询价：不承诺现货与交期，车型配置、交付、培训和售后条款均逐单确认后再报价。",
    noteEn: "Fire vehicles are project inquiries: no stock or delivery time is promised; configuration, delivery, training and after-sales terms are confirmed per order before quoting.",
    subcategoryKey: "fire-vehicle"
  },
  {
    slug: "fire-robots-drones",
    group: "vehicle",
    nameZh: "消防机器人/无人机",
    nameEn: "Fire Robots and Drones",
    scenarioZh:
      "消防灭火/侦察机器人与热像侦察无人机方案型询价，适用于高危火场侦察、灭火辅助和现场信息回传。按任务场景逐单确认平台与服务条款，不承诺现货与交期。",
    scenarioEn:
      "Project inquiry for firefighting/recon robots and thermal-imaging drones for high-risk fireground reconnaissance, suppression support and situational awareness. Platform and service terms are confirmed per order; no stock or delivery time is promised.",
    params: [
      { nameZh: "任务类型", noteZh: "侦察、灭火、排烟、照明或物资投送等任务先分清，再定机器人或无人机平台", nameEn: "Mission type", noteEn: "Separate reconnaissance, suppression, ventilation, lighting and delivery missions before choosing a robot or drone platform" },
      { nameZh: "作业环境", noteZh: "高温、浓烟、地下空间、危化或开阔火场等环境决定防护与通信口径", nameEn: "Operating environment", noteEn: "Heat, smoke, below-grade, hazmat or open-fireground conditions set protection and communications scope" },
      { nameZh: "续航、遥控与载荷口径", noteZh: "续航、遥控距离、图传和载荷逐项核对，不预设数值", nameEn: "Endurance, control and payload", noteEn: "Verify endurance, control range, video link and payload item by item; no preset values" },
      { nameZh: "灭火/侦察载荷", noteZh: "水炮、泡沫、热像、气体检测等载荷按任务成套确认兼容性", nameEn: "Suppression and sensing payloads", noteEn: "Confirm water/foam, thermal imaging and gas-detection payload compatibility as a set" },
      { nameZh: "培训、维保与售后", noteZh: "操作培训、备件、维保周期和售后响应条款逐单确认", nameEn: "Training, maintenance and after-sales", noteEn: "Confirm operator training, spares, maintenance cycle and service response per order" }
    ],
    noteZh: "消防机器人/无人机为方案型询价：不承诺现货与交期，交付、培训和售后逐单确认。无人机飞行资质、实名登记与空域合规须按使用地现行规定核对。",
    noteEn: "Robots and drones are project inquiries: no stock or delivery time is promised; delivery, training and after-sales are confirmed per order. Drone operator qualification, registration and airspace compliance must be checked against current local rules.",
    subcategoryKey: "robot-drone"
  },

  // ---- 固定灭火与建筑消防 2 位（产品询价与转介） ----
  {
    slug: "fixed-suppression-systems",
    group: "fixed",
    nameZh: "气体/细水雾/厨房/储能灭火",
    nameEn: "Gas, Water-Mist, Kitchen and Energy-Storage Suppression",
    scenarioZh:
      "气体灭火、细水雾、厨房灭火与储能灭火系统产品选型询价与转介，按保护对象和场所条件核对产品口径。帝昂不包工程，设计、施工与验收须由具备相应资质的单位承担。",
    scenarioEn:
      "Product selection inquiry and referral for gas, water-mist, kitchen and energy-storage suppression systems, checked by protected asset and venue conditions. Diang does not undertake the engineering works; design, installation and acceptance must be handled by qualified contractors.",
    params: [
      { nameZh: "保护对象与场所", noteZh: "机房、配电、厨房、储能舱等保护对象和空间条件先说清，再定系统类型", nameEn: "Protected asset and venue", noteEn: "State data-room, electrical, kitchen or energy-storage assets and space conditions before choosing a system type" },
      { nameZh: "灭火介质适用性", noteZh: "气体、细水雾等介质须与火灾类型、人员停留和设备兼容性逐项核对", nameEn: "Agent suitability", noteEn: "Check gas or water-mist suitability against fire class, occupancy and equipment compatibility" },
      { nameZh: "系统构成与联动", noteZh: "探测、控制、释放和报警联动等产品构成按点位与系统清单询价", nameEn: "System composition and interfaces", noteEn: "Quote detection, control, discharge and alarm interfaces from a device and system schedule" },
      { nameZh: "产品认证", noteZh: "涉及 CCC 等认证的产品逐款核对证书与型号一致性，证书资料供货前确认", nameEn: "Product certification", noteEn: "For CCC and other certified products, verify certificate-to-model consistency per model before supply" },
      { nameZh: "工程实施与验收路径", noteZh: "设计、施工、调试和验收的资质单位与路径在询价时先明确，产品供货与工程实施分开确认", nameEn: "Installation and acceptance route", noteEn: "Clarify qualified design, installation, commissioning and acceptance parties up front; separate product supply from engineering works" }
    ],
    noteZh: "本选型位为产品询价与转介，不包工程：设计、施工、调试与验收须由具备相应资质的单位承担。涉及 CCC 的产品供货前核证书型号一致性。",
    noteEn: "This slot is for product inquiry and referral, not engineering works: design, installation, commissioning and acceptance require qualified contractors. CCC products are checked for certificate-to-model consistency before supply.",
    subcategoryKey: "fixed-suppression"
  },
  {
    slug: "fire-alarm-emergency-lighting",
    group: "fixed",
    nameZh: "报警与应急照明疏散",
    nameEn: "Fire Alarm, Emergency Lighting and Exit Signage",
    scenarioZh:
      "火灾报警、应急照明与疏散指示产品选型询价与转介，按建筑类型、系统现状和点位清单核对产品口径。帝昂不包工程，设计、施工与验收须由具备相应资质的单位承担。",
    scenarioEn:
      "Product selection inquiry and referral for fire alarm, emergency lighting and exit signage, checked by building type, existing systems and device schedule. Diang does not undertake the engineering works; design, installation and acceptance must be handled by qualified contractors.",
    params: [
      { nameZh: "建筑类型与使用性质", noteZh: "建筑用途、楼层、人员密度和疏散路径决定报警与照明疏散配置口径", nameEn: "Building type and occupancy", noteEn: "Use, floors, occupant density and escape routes set alarm and emergency-lighting scope" },
      { nameZh: "点位清单", noteZh: "探测器、手动报警、声光、应急灯和疏散指示按点位清单逐项询价，避免漏项", nameEn: "Device schedule", noteEn: "Quote detectors, manual call points, sounders/strobes, emergency lights and exit signs from a device schedule" },
      { nameZh: "系统兼容与联动", noteZh: "与现有报警主机、广播、门禁和消防联动系统的兼容性逐项核对", nameEn: "Compatibility and interfaces", noteEn: "Verify compatibility with existing alarm panels, PA, access control and fire-system interfaces" },
      { nameZh: "供电与备用电源", noteZh: "主备电、集中/自带电源形式和持续工作口径按系统方案确认，不预设数值", nameEn: "Power and backup supply", noteEn: "Confirm mains/backup, central or self-contained supply and duration scope by system design; no preset values" },
      { nameZh: "产品认证与工程路径", noteZh: "涉及 CCC 的产品逐款核证书型号一致性；设计、施工、调试和验收资质路径先明确", nameEn: "Certification and works route", noteEn: "Verify CCC certificate-to-model consistency per model; clarify qualified design, installation, commissioning and acceptance routes" }
    ],
    noteZh: "本选型位为产品询价与转介，不包工程：设计、施工、调试与验收须由具备相应资质的单位承担。报警与应急照明疏散涉及 CCC 的产品供货前核证书型号一致性。",
    noteEn: "This slot is for product inquiry and referral, not engineering works: design, installation, commissioning and acceptance require qualified contractors. CCC alarm and emergency-lighting products are checked for certificate-to-model consistency before supply.",
    subcategoryKey: "alarm-lighting"
  }
];

export function selectionSlotBySlug(slug: string): SelectionSlot | undefined {
  return SELECTION_SLOTS.find((slot) => slot.slug === slug);
}

export function selectionSlotsForGroup(groupKey: string): SelectionSlot[] {
  return SELECTION_SLOTS.filter((slot) => slot.group === groupKey);
}

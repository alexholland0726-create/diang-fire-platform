import type { Metadata } from "next";
import HomeDeck, { type HomeChapter, type HomeScenario } from "@/components/home-deck";
import { DISPLAY_GROUPS, fwStrings } from "@/lib/framework";
import { countByCategoryNameZh, getDisplayGroups } from "@/lib/framework-server";
import { pageMetadata } from "@/lib/seo";
import { site, type Locale } from "@/lib/site";

export const dynamic = "force-dynamic";

export function generateMetadata({ params }: { params: { locale: Locale } }): Metadata {
  const locale = params.locale === "en" ? "en" : "zh";
  const isZh = locale === "zh";
  const t = fwStrings(locale);
  const categories = DISPLAY_GROUPS.map((g) => (isZh ? g.nameZh : g.nameEn)).join(
    isZh ? "、" : ", "
  );
  return pageMetadata({
    locale,
    path: "",
    title: `${isZh ? site.nameZh : site.nameEn} | ${t.heroTitle}`,
    description: isZh
      ? `${t.heroLead}${categories}，按分类浏览、按型号询价。`
      : `${t.heroLead} ${categories}. Browse by category and request a quote by model.`,
    image: "/site-images/hero-msa-night.jpg",
    imageAlt: isZh ? "消防员佩戴正压式空气呼吸器走向火灾现场" : "Firefighters in SCBA at a night fire scene"
  });
}

// 首页 5 个分类章（v29 定稿顺序）与配图（Pexels 免费商用图，2026-12-20 按图片应用方案换图）。
const CHAPTER_IMAGES: Record<string, { image: string; alt: string }> = {
  rescue: { image: "/site-images/vehicle-rescue-hydraulic-tool.jpg", alt: "液压破拆救援工具作业" },
  resp: { image: "/site-images/chapter-respiratory.jpg", alt: "红烟中佩戴全面罩的两名消防员" },
  ppe: { image: "/site-images/chapter-firewear.jpg", alt: "身穿灭火防护服的消防员站在火焰前" },
  ext: { image: "/site-images/chapter-extinguishing.jpg", alt: "身着银色隔热服的消防员持水枪压制火墙" },
  ind: { image: "/site-images/chapter-industrial.jpg", alt: "消防员手持照明灯" }
};

const SCENARIO_IMAGES = {
  fire: { image: "/site-images/scenario-fire-rescue.jpg", alt: "消防员在火焰训练现场作业" },
  industry: { image: "/site-images/scenario-industry-maintenance.jpg", alt: "消防车器材舱内整齐陈列的救援器材" },
  height: { image: "/site-images/scenario-height-work.jpg", alt: "云梯伸向高层建筑外立面" },
  chemical: { image: "/site-images/scenario-hazmat.jpg", alt: "身着银色防化服的两名处置人员" }
};

export default function HomePage({ params }: { params: { locale: Locale } }) {
  const locale = params.locale === "en" ? "en" : "zh";
  const isZh = locale === "zh";
  const groups = getDisplayGroups();
  const groupByKey = new Map(groups.map((g) => [g.key, g]));

  // 首页只保留 5 个章节（克制路线），10 一级类全量入口在产品中心目录页。
  const chapterKeys = ["rescue", "resp", "ppe", "ext", "ind"] as const;
  const chapters: HomeChapter[] = chapterKeys.map((key) => {
    const group = groupByKey.get(key) ?? DISPLAY_GROUPS.find((g) => g.key === key)!;
    const img = CHAPTER_IMAGES[key];
    return {
      key,
      title: isZh ? group.nameZh : group.nameEn,
      chips: isZh ? group.chipsZh : group.chipsEn,
      image: img.image,
      alt: img.alt,
      groupHref: `/${locale}/products?group=${key}`
    };
  });

  // 场景卡款数一律运行时计数（按数据分类中文名匹配，与服务器数据编号无关）；
  // 某分类当前无产品时，该款数不写进文案。
  const fireCount = groupByKey.get("rescue")?.count ?? 0;
  const respCount = groupByKey.get("resp")?.count ?? 0;
  const fallCount = countByCategoryNameZh("坠落防护");
  const gasCount = countByCategoryNameZh("气体检测");
  const handCount = countByCategoryNameZh("手部防护");

  const countParts = (parts: Array<[string, number]>) =>
    parts
      .filter(([, n]) => n > 0)
      .map(([label, n]) => (isZh ? `${label} ${n} 款` : `${n} ${label}`))
      .join(" · ");
  const withCounts = (lead: string, parts: Array<[string, number]>) => {
    const counts = countParts(parts);
    return counts ? `${lead}${isZh ? "。" : ". "}${counts}` : lead;
  };

  const scenarios: HomeScenario[] = [
    {
      title: isZh ? "消防救援" : "Fire Rescue",
      desc: withCounts(isZh ? "消防灭火与应急救援现场" : "Firefighting and emergency rescue", [
        [isZh ? "抢险救援" : "technical rescue", fireCount],
        [isZh ? "呼吸防护" : "respiratory protection", respCount]
      ]),
      image: SCENARIO_IMAGES.fire.image,
      alt: SCENARIO_IMAGES.fire.alt,
      href: `/${locale}/products?group=rescue`
    },
    {
      title: isZh ? "工业检修" : "Industrial Maintenance",
      desc: withCounts(
        isZh ? "石化、制造、仓储与有限空间作业" : "Petrochemical, manufacturing, warehousing and confined spaces",
        [
          [isZh ? "坠落防护" : "fall protection", fallCount],
          [isZh ? "气体检测" : "gas detection", gasCount]
        ]
      ),
      image: SCENARIO_IMAGES.industry.image,
      alt: SCENARIO_IMAGES.industry.alt,
      href: `/${locale}/products?group=ind`
    },
    {
      title: isZh ? "高空作业" : "Working at Height",
      desc: withCounts(isZh ? "高层救援与高空作业防护" : "High-rise rescue and work at height", [
        [isZh ? "坠落防护" : "fall protection", fallCount]
      ]),
      image: SCENARIO_IMAGES.height.image,
      alt: SCENARIO_IMAGES.height.alt,
      href: `/${locale}/products?group=ind`
    },
    {
      title: isZh ? "危化品处置" : "Hazmat Response",
      desc: withCounts(isZh ? "化工与危化品作业防护" : "Chemical and hazmat operations", [
        [isZh ? "气体检测" : "gas detection", gasCount],
        [isZh ? "防化手套" : "chemical gloves", handCount]
      ]),
      image: SCENARIO_IMAGES.chemical.image,
      alt: SCENARIO_IMAGES.chemical.alt,
      href: `/${locale}/products?group=detect`
    }
  ];

  return (
    <HomeDeck
      locale={locale}
      heroImage="/site-images/hero-msa-night.jpg"
      chapters={chapters}
      scenarios={scenarios}
    />
  );
}

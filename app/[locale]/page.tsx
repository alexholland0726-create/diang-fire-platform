import HomeDeck, { type HomeChapter, type HomeScenario } from "@/components/home-deck";
import { DISPLAY_GROUPS } from "@/lib/framework";
import { countByCategoryNameZh, getDisplayGroups } from "@/lib/framework-server";
import type { Locale } from "@/lib/site";

export const dynamic = "force-dynamic";

// 首页 5 个分类章（v29 定稿顺序）与站内实拍图。
const CHAPTER_IMAGES: Record<string, { image: string; alt: string }> = {
  fire: { image: "/site-images/respiratory-scba-cylinder.jpg", alt: "正压式空气呼吸器气瓶、全面罩与头盔" },
  resp: { image: "/site-images/industrial-respirator-team.jpg", alt: "佩戴全面罩的作业团队" },
  wear: { image: "/site-images/firewear-firefighter-portrait.jpg", alt: "消防员身着灭火防护服，消防车前肖像" },
  ext: { image: "/site-images/extinguishing-water-foam.jpg", alt: "消防员手持水枪喷射水雾灭火" },
  ind: { image: "/site-images/fire-truck-equipment-shelves.jpg", alt: "消防员从消防车器材架取用阀门、油锯等器材" }
};

const SCENARIO_IMAGES = {
  fire: { image: "/site-images/respiratory-scba-cylinder.jpg", alt: "正压式空气呼吸器气瓶、全面罩与头盔" },
  industry: { image: "/site-images/rescue-tools-spreader.jpg", alt: "消防员手持液压破拆工具" },
  height: { image: "/site-images/high-rise-rescue-ladder.jpg", alt: "云梯消防车参与高层救援" },
  chemical: { image: "/site-images/industrial-respirator-team.jpg", alt: "佩戴全面罩的作业团队" }
};

export default function HomePage({ params }: { params: { locale: Locale } }) {
  const locale = params.locale === "en" ? "en" : "zh";
  const isZh = locale === "zh";
  const groups = getDisplayGroups();
  const groupByKey = new Map(groups.map((g) => [g.key, g]));

  const chapterKeys = ["fire", "resp", "wear", "ext", "ind"] as const;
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
  const fireCount = groupByKey.get("fire")?.count ?? 0;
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
        [isZh ? "消防应急装备" : "fire equipment", fireCount],
        [isZh ? "呼吸防护" : "respiratory protection", respCount]
      ]),
      image: SCENARIO_IMAGES.fire.image,
      alt: SCENARIO_IMAGES.fire.alt,
      href: `/${locale}/products?group=fire`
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
      href: `/${locale}/products?group=gas`
    }
  ];

  return (
    <HomeDeck
      locale={locale}
      heroImage="/site-images/hero-fire-scene.jpg"
      chapters={chapters}
      scenarios={scenarios}
    />
  );
}

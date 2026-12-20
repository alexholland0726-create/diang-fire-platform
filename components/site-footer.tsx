import Link from "next/link";
import { fwStrings } from "@/lib/framework";
import { site, type Locale } from "@/lib/site";

/**
 * 炭灰页脚：链接栏只放真实存在的页面；没有真实后端的功能（订阅）和
 * 没有真实账号的社媒不显示，不编造链接与账号。
 * 公司信息三行 + 备案号 + 版权行保留。
 */
export function SiteFooter({ locale }: { locale: Locale }) {
  const t = fwStrings(locale);
  const isZh = locale === "zh";

  return (
    <footer className="fw-footer">
      <div className="fw-foot-wrap">
        <div className="fw-foot-main">
          <div className="fw-foot-cols">
            <div>
              <h4>{t.companyIntro}</h4>
              <Link href={`/${locale}/about`}>{isZh ? "关于我们" : "About Us"}</Link>
              <Link href={`/${locale}/solutions`}>{isZh ? "解决方案" : "Solutions"}</Link>
              <Link href={`/${locale}/cases`}>{isZh ? "客户案例" : "Cases"}</Link>
              <Link href={`/${locale}/insights`}>{isZh ? "行业资讯" : "Insights"}</Link>
            </div>
            <div>
              <h4>{t.support}</h4>
              <Link href={`/${locale}/products`}>{t.products}</Link>
              <Link href={`/${locale}/inquiry`}>{t.submitInquiry}</Link>
            </div>
            <div>
              <h4>{t.contact}</h4>
              <a href={`tel:${site.phone.replace(/-/g, "")}`}>{site.phone}</a>
              <a href={`tel:${site.mobile}`}>{site.mobile}</a>
              <a href={`mailto:${site.email}`}>{site.email}</a>
            </div>
          </div>
        </div>

        <div className="fw-foot-company">
          <span className="fw-foot-company-line">{site.nameZh}</span>
          <span className="fw-foot-company-line">{site.addressZh}</span>
          <span className="fw-foot-company-line">
            <a href={`tel:${site.phone.replace(/-/g, "")}`}>{site.phone}</a> ·{" "}
            <a href={`tel:${site.mobile}`}>{site.mobile}</a> ·{" "}
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </span>
          <br />
          <span>
            ICP备案号：
            <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener">
              沪ICP备2026014871号
            </a>{" "}
            · 工信部备案查询 · {t.certNote}
          </span>
          <br />
          <span className="fw-copy">{t.rights}</span>
        </div>
      </div>
    </footer>
  );
}

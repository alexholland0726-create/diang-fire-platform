"use client";

import { useState } from "react";
import Link from "next/link";
import { fwStrings } from "@/lib/framework";
import { site, type Locale } from "@/lib/site";

/**
 * 炭灰页脚（v12/v19/v23 定稿）：Oura 式中性炭灰底 #232323；订阅 + 四栏链接 + 法律行 +
 * 三行公司信息。未建页面、未提供的社媒账号、订阅功能一律只弹提示，不编造链接与账号。
 */
export function SiteFooter({ locale }: { locale: Locale }) {
  const t = fwStrings(locale);
  const [toast, setToast] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [email, setEmail] = useState("");

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 3200);
  }

  const pending = (message: string) => () => showToast(message);

  return (
    <>
      <footer className="fw-footer">
        <div className="fw-foot-wrap">
          <div className="fw-foot-main">
            <div className="fw-foot-sub">
              <h2>{t.subscribeTitle}</h2>
              <form
                className="fw-sub-box"
                onSubmit={(e) => {
                  e.preventDefault();
                  setSubscribed(true);
                }}
              >
                <input
                  type="email"
                  placeholder={t.subscribePlaceholder}
                  aria-label={t.subscribePlaceholder}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <button type="submit" aria-label="订阅">
                  →
                </button>
              </form>
              {subscribed ? (
                <p className="fw-privacy">{t.subscribePending}</p>
              ) : (
                <p className="fw-privacy">
                  {locale === "zh"
                    ? "我们高度重视您的数据安全保护。了解更多内容，请阅读我们的"
                    : "We take your data security seriously. Learn more in our "}
                  <button type="button" onClick={pending(t.pageBuilding)}>
                    {locale === "zh" ? "隐私政策" : "Privacy Policy"}
                  </button>
                  。
                </p>
              )}
            </div>
            <div className="fw-foot-cols">
              <div>
                <h4>{t.companyIntro}</h4>
                <Link href={`/${locale}/about`}>{locale === "zh" ? "关于我们" : "About Us"}</Link>
                <button type="button" onClick={pending(t.pageBuilding)}>
                  {locale === "zh" ? "管理团队" : "Management"}
                </button>
                <button type="button" onClick={pending(t.pageBuilding)}>
                  {locale === "zh" ? "新闻中心" : "News"}
                </button>
                <button type="button" onClick={pending(t.pageBuilding)}>
                  {locale === "zh" ? "招贤纳士" : "Careers"}
                </button>
              </div>
              <div>
                <h4>{t.support}</h4>
                <button type="button" onClick={pending(t.pageBuilding)}>
                  {locale === "zh" ? "选型指南" : "Selection Guides"}
                </button>
                <button type="button" onClick={pending(t.pageBuilding)}>
                  {locale === "zh" ? "证书查询" : "Certificates"}
                </button>
                <button type="button" onClick={pending(t.pageBuilding)}>
                  {locale === "zh" ? "售后服务" : "After-sales"}
                </button>
                <Link href={`/${locale}/inquiry`}>{t.submitInquiry}</Link>
              </div>
              <div>
                <h4>{t.business}</h4>
                <button type="button" onClick={pending(t.pageBuilding)}>
                  {locale === "zh" ? "机构合作" : "Institutional"}
                </button>
                <button type="button" onClick={pending(t.pageBuilding)}>
                  {locale === "zh" ? "经销合作" : "Distribution"}
                </button>
                <Link href={`/${locale}/products`}>{t.products}</Link>
              </div>
              <div>
                <h4>{t.followUs}</h4>
                <button type="button" onClick={pending(t.accountPending)}>
                  {locale === "zh" ? "微信公众号" : "WeChat"}
                </button>
                <button type="button" onClick={pending(t.accountPending)}>
                  {locale === "zh" ? "抖音" : "Douyin"}
                </button>
                <button type="button" onClick={pending(t.accountPending)}>
                  {locale === "zh" ? "视频号" : "Channels"}
                </button>
              </div>
            </div>
          </div>

          <div className="fw-foot-legal">
            <div className="fw-foot-legal-links">
              <button type="button" onClick={pending(t.pageBuilding)}>
                {locale === "zh" ? "服务条款" : "Terms"}
              </button>
              <button type="button" onClick={pending(t.pageBuilding)}>
                {locale === "zh" ? "隐私政策" : "Privacy Policy"}
              </button>
              <button type="button" onClick={pending(t.pageBuilding)}>
                {locale === "zh" ? "知识产权声明" : "IP Statement"}
              </button>
              <button type="button" onClick={pending(t.pageBuilding)}>
                {locale === "zh" ? "安全中心" : "Security"}
              </button>
            </div>
            <button type="button" className="fw-lang-btn" onClick={pending(t.langPending)}>
              {locale === "zh" ? "简体中文 ⌄" : "English ⌄"}
            </button>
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
      {toast ? (
        <div className="fw-toast show" role="status">
          {toast}
        </div>
      ) : null}
    </>
  );
}

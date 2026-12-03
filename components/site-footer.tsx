import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { dictionary, site, type Locale } from "@/lib/site";

// Shared public footer (P0-07 / P0-08). Used by every public page; the admin
// area intentionally does not use it.
// ICP filing confirmed by Alex 2026-12-03 (MIIT notice, approved 2026-04-20):
// 沪ICP备2026014871号
export function SiteFooter({ locale }: { locale: Locale }) {
  const isZh = locale === "zh";
  const t = dictionary[locale];
  const year = new Date().getFullYear();
  const navLinks = t.nav.map((label, index) => {
    const hrefs = [
      `/${locale}`,
      `/${locale}/products`,
      `/${locale}/solutions`,
      `/${locale}/cases`,
      `/${locale}/insights`,
      `/${locale}/about`
    ];
    return { label, href: hrefs[index] || `/${locale}` };
  });

  return (
    <footer className="bg-ink px-5 pb-28 pt-10 text-white md:pb-10 md:pt-10">
      <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <BrandLogo inverse />
          <p className="mt-4 max-w-md text-sm leading-7 text-white/65">
            {isZh ? site.addressZh : site.addressEn}
          </p>
          <p className="mt-2 text-sm leading-7 text-white/65">
            {site.email} · {site.phone} / {site.mobile}
          </p>
        </div>
        <div>
          <div className="text-sm font-semibold text-gold">
            {isZh ? "网站导航" : "Site Navigation"}
          </div>
          <ul className="mt-4 space-y-2 text-sm text-white/70">
            {navLinks.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-gold">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href={`/${locale}/inquiry`} className="hover:text-gold">
                {t.ctaInquiry}
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <div className="text-sm font-semibold text-gold">
            {isZh ? "联系我们" : "Contact"}
          </div>
          <ul className="mt-4 space-y-2 text-sm text-white/70">
            <li>
              <a href={`tel:${site.phone}`} className="hover:text-gold">
                {isZh ? "官方电话" : "Office Phone"}：{site.phone}
              </a>
            </li>
            <li>
              <a href={`tel:${site.mobile}`} className="hover:text-gold">
                {isZh ? "业务手机" : "Mobile"}：{site.mobile}
              </a>
            </li>
            <li>
              <a href={`mailto:${site.email}`} className="hover:text-gold">
                {site.email}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="mx-auto mt-8 flex max-w-7xl flex-col gap-2 border-t border-white/10 pt-5 text-xs leading-6 text-white/50 md:flex-row md:items-center md:justify-between">
        <span>
          © {year} {isZh ? site.nameZh : site.nameEn}
          {isZh ? " 版权所有" : " All rights reserved."}
        </span>
        <span>
          {isZh ? "ICP备案号：沪ICP备2026014871号" : "ICP Filing: 沪ICP备2026014871号"} ·{" "}
          <a
            href="https://beian.miit.gov.cn/"
            target="_blank"
            rel="noreferrer"
            className="hover:text-gold"
          >
            {isZh ? "工信部备案查询" : "MIIT Filing Lookup"}
          </a>
        </span>
      </div>
    </footer>
  );
}

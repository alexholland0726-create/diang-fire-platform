"use client";

import { useState } from "react";
import Link from "next/link";
import { DISPLAY_GROUPS, fwStrings } from "@/lib/framework";
import type { Locale } from "@/lib/site";

type SiteHeaderProps = {
  locale: Locale;
  /** home：章节点击滚动到对应屏（v29 的 data-goto）；site：章节链接进目录页对应分组。 */
  variant: "home" | "site";
  /** home 模式下是否处于浅色屏（白底屏 / 页脚区），导航切白底深字。 */
  light?: boolean;
  onGotoScreen?: (index: number) => void;
};

/**
 * 极简导航（v29 定稿）：品牌字 + 5 个分类入口；无右上角红色询价按钮、无悬浮按钮
 * （Alex 2026-12-04 决定去掉，买家自会从末页联系方式找过来）。
 */
export function SiteHeader({ locale, variant, light = false, onGotoScreen }: SiteHeaderProps) {
  const t = fwStrings(locale);
  const [menuOpen, setMenuOpen] = useState(false);

  const chapters = DISPLAY_GROUPS.filter((g) => ["rescue", "resp", "ppe", "ext", "ind"].includes(g.key));

  function gotoScreen(index: number) {
    setMenuOpen(false);
    onGotoScreen?.(index);
  }

  return (
    <header className={`fw-nav${light ? " scrolled" : ""}`}>
      <div className="fw-nav-inner">
        {variant === "home" ? (
          <a className="fw-logo" onClick={() => gotoScreen(0)}>
            帝昂实业<small>SHANGHAI DIANG</small>
          </a>
        ) : (
          <Link className="fw-logo" href={`/${locale}`}>
            帝昂实业<small>SHANGHAI DIANG</small>
          </Link>
        )}
        <button
          className="fw-menu-btn"
          type="button"
          aria-label="打开菜单"
          onClick={() => setMenuOpen((v) => !v)}
        >
          ☰
        </button>
        <ul className={`fw-nav-links${menuOpen ? " open" : ""}`}>
          {chapters.map((chapter, i) => (
            <li key={chapter.key}>
              {variant === "home" ? (
                <a onClick={() => gotoScreen(i + 1)}>
                  {locale === "zh" ? chapter.nameZh : chapter.nameEn}
                </a>
              ) : (
                <Link href={`/${locale}/products?group=${chapter.key}`}>
                  {locale === "zh" ? chapter.nameZh : chapter.nameEn}
                </Link>
              )}
            </li>
          ))}
          {variant === "site" ? (
            <li>
              <Link href={`/${locale}/products`}>{t.allProducts}</Link>
            </li>
          ) : null}
        </ul>
      </div>
    </header>
  );
}

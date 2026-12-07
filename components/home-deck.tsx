"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { fwStrings } from "@/lib/framework";
import type { Locale } from "@/lib/site";

export type HomeChapter = {
  key: string;
  title: string;
  chips: string[];
  image: string;
  alt: string;
  groupHref: string;
};

export type HomeScenario = {
  title: string;
  desc: string;
  image: string;
  alt: string;
  href: string;
};

type HomeDeckProps = {
  locale: Locale;
  heroImage: string;
  chapters: HomeChapter[];
  scenarios: HomeScenario[];
};

/**
 * 首页固定层滚动（v29 定稿的 React 移植）：
 * 7 屏全部 position:fixed，z-index 按顺序递增（后屏盖前屏），.deck 只做 910svh 滚动占位；
 * JS 按滚动位置写每屏 transform，不依赖 position:sticky。
 * 视差（进入图慢 17.5%、离场图后段上漂 0.2 倍）、固定文字覆盖层（45% 处切换）、
 * 圆点导航、开场 1200ms 放大、prefers-reduced-motion 全部按 v29 保留。
 * 所有 window 读写只在 useEffect / 事件回调里，SSR 不读 window。
 */
export default function HomeDeck({ locale, heroImage, chapters, scenarios }: HomeDeckProps) {
  const t = fwStrings(locale);
  const screenCount = 7; // 首屏 + 5 分类章 + 按场景找
  const STEP = 1.3; // 每屏占 1.3 屏滚动距离：100vh 画面 + 30vh 停留
  const LAG = 0.175;
  const EXIT_DRIFT = 0.2;
  const OV_SWITCH = 0.45;

  const screensRef = useRef<Array<HTMLElement | null>>([]);
  const slideImgsRef = useRef<Array<HTMLImageElement | null>>([]);
  const heroImgRef = useRef<HTMLImageElement | null>(null);
  const reducedRef = useRef(false);
  const tickingRef = useRef(false);
  const stateRef = useRef({ chapter: -1, idx: 0, light: false });

  const [activeChapter, setActiveChapter] = useState(-1);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isLight, setIsLight] = useState(false);
  const [toast, setToast] = useState("");

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 3200);
  }, []);

  const update = useCallback(() => {
    tickingRef.current = false;
    const y = window.scrollY || window.pageYOffset;
    const vh = window.innerHeight;
    const deckH = screenCount * STEP * vh;
    const p: number[] = [];
    const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

    screensRef.current.forEach((scr, i) => {
      if (!scr) return;
      const start = i * STEP * vh;
      p[i] = clamp((y - (start - vh)) / vh, 0, 1);
      scr.style.transform = `translateY(${((1 - p[i]) * vh).toFixed(1)}px)`;
    });

    if (!reducedRef.current) {
      screensRef.current.forEach((scr, i) => {
        if (!scr) return;
        const img = slideImgsRef.current[i];
        if (img) {
          const lag = LAG * vh * p[i];
          const exitP = i + 1 < screenCount ? p[i + 1] : 0;
          const drift = EXIT_DRIFT * vh * clamp(2 * exitP - 1, 0, 1);
          img.style.transform = `translateY(${(lag - drift).toFixed(1)}px)`;
        }
      });
      const hero = heroImgRef.current;
      if (hero) {
        const drift0 = EXIT_DRIFT * vh * clamp(2 * p[1] - 1, 0, 1);
        hero.style.transform = drift0 ? `translateY(${(-drift0).toFixed(1)}px)` : "";
      }
    }

    let ch = -1;
    for (let i = 1; i <= 5; i++) {
      if (p[i] >= OV_SWITCH && p[i + 1] < OV_SWITCH) {
        ch = i;
        break;
      }
    }
    let idx = 0;
    screensRef.current.forEach((_, i) => {
      if (y >= i * STEP * vh - vh * 0.5) idx = i;
    });
    const inFooter = y >= deckH - vh * 0.5;
    const light = !inFooter && idx === 6;

    const prev = stateRef.current;
    if (ch !== prev.chapter || idx !== prev.idx || light !== prev.light) {
      stateRef.current = { chapter: ch, idx, light };
      setActiveChapter(ch);
      setActiveIdx(idx);
      setIsLight(light);
    }
  }, []);

  useEffect(() => {
    reducedRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    screensRef.current.forEach((scr, i) => {
      if (scr) scr.style.zIndex = String(i + 1);
    });
    const requestTick = () => {
      if (!tickingRef.current) {
        tickingRef.current = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", requestTick, { passive: true });
    window.addEventListener("resize", requestTick);
    return () => {
      window.removeEventListener("scroll", requestTick);
      window.removeEventListener("resize", requestTick);
    };
  }, [update]);

  function scrollToScreen(index: number) {
    const vh = window.innerHeight;
    window.scrollTo({
      top: index * STEP * vh,
      behavior: reducedRef.current ? "auto" : "smooth"
    });
  }

  function scrollToFooter() {
    const vh = window.innerHeight;
    window.scrollTo({
      top: screenCount * STEP * vh,
      behavior: reducedRef.current ? "auto" : "smooth"
    });
  }

  return (
    <>
      <SiteHeader
        locale={locale}
        variant="home"
        light={isLight}
        onGotoScreen={scrollToScreen}
      />

      <div className="fw-deck">
        {/* 首屏 */}
        <section
          className="fw-screen"
          ref={(el) => {
            screensRef.current[0] = el;
          }}
          style={{ transform: "translateY(0)" }}
        >
          <img
            ref={heroImgRef}
            className="fw-screen-photo fw-hero-img"
            src={heroImage}
            alt="消防员佩戴正压式空气呼吸器走向火灾现场"
            onAnimationEnd={(e) => {
              e.currentTarget.style.animation = "none";
            }}
          />
          <div className="fw-shade" />
          <div className="fw-panel">
            <div className="fw-panel-inner">
              <h2 className="fw-hero-title fw-hero-h">{t.heroTitle}</h2>
              <p className="fw-scene fw-hero-lead" style={{ marginTop: 22, maxWidth: 620 }}>
                {t.heroLead}
              </p>
              <div className="fw-actions fw-hero-actions" style={{ marginTop: 34 }}>
                <button
                  type="button"
                  className="fw-btn fw-btn-red"
                  onClick={scrollToFooter}
                  style={{ minHeight: 52 }}
                >
                  {t.submitInquiry}
                </button>
                <button
                  type="button"
                  className="fw-btn fw-btn-ghost-light"
                  onClick={() => scrollToScreen(1)}
                  style={{ minHeight: 52 }}
                >
                  {t.viewSeries}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 5 个分类章（图层；文字在共用覆盖层） */}
        {chapters.map((chapter, i) => (
          <section
            key={chapter.key}
            className="fw-screen"
            ref={(el) => {
              screensRef.current[i + 1] = el;
            }}
            style={{ transform: "translateY(100vh)" }}
          >
            <img
              ref={(el) => {
                slideImgsRef.current[i + 1] = el;
              }}
              className="fw-screen-photo fw-slide-img"
              src={chapter.image}
              alt={chapter.alt}
            />
            <div className="fw-shade" />
          </section>
        ))}

        {/* 按场景找（白底屏） */}
        <section
          className="fw-screen fw-white-screen"
          ref={(el) => {
            screensRef.current[6] = el;
          }}
          style={{ transform: "translateY(100vh)" }}
        >
          <div className="fw-wrap">
            <span className="fw-num" style={{ fontSize: 14, fontWeight: 700, letterSpacing: ".2em", color: "#191878" }}>
              {t.scenariosKicker}
            </span>
            <h2 style={{ marginTop: 12 }}>{t.scenariosTitle}</h2>
            <p className="fw-sub">{t.scenariosSub}</p>
            <div className="fw-scen-grid">
              {scenarios.map((scen) => (
                <Link key={scen.title} href={scen.href} className="fw-scen">
                  <img src={scen.image} alt={scen.title} />
                  <div className="fw-scen-body">
                    <h3>{scen.title}</h3>
                    <p>{scen.desc}</p>
                    <p className="fw-go">{t.scenarioGo}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* 章节文字覆盖层：5 个分类章共用一个 fixed 文字层，位置全程不动，45% 处切换 */}
      <div className={`fw-panel fw-chapter-ov${activeChapter !== -1 ? " show" : ""}`}>
        {chapters.map((chapter, i) => (
          <div
            key={chapter.key}
            className={`fw-panel-inner fw-slide-in fw-ov-item${activeChapter === i + 1 ? " on" : ""}`}
          >
            <h2>{chapter.title}</h2>
            <div className="fw-chips">
              {chapter.chips.map((chip) => (
                <span key={chip} className="fw-chip">
                  <b>{chip}</b>
                </span>
              ))}
            </div>
            <div className="fw-actions">
              <button
                type="button"
                className="fw-text-link red"
                onClick={() => showToast(t.catalogPdfPending)}
              >
                {t.downloadCatalog}
              </button>
              <Link className="fw-text-link" href={chapter.groupHref}>
                {t.viewAll}
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* 右侧圆点导航 */}
      <div className={`fw-dots${isLight ? " light" : ""}`}>
        {["首屏", ...chapters.map((c) => c.title), "按场景找"].map((label, i) => (
          <button
            key={label}
            type="button"
            title={label}
            aria-label={label}
            className={activeIdx === i ? "on" : ""}
            onClick={() => scrollToScreen(i)}
          />
        ))}
      </div>

      <SiteFooter locale={locale} />

      {toast ? (
        <div className="fw-toast show" role="status">
          {toast}
        </div>
      ) : null}
    </>
  );
}

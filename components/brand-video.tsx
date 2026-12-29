"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/site";

/**
 * 首页品牌片（30 秒）：位于 7 屏滚动之后、页脚之前，不参与首屏 LCP。
 * 视频源只在区块接近视口时才挂载加载；静音、playsInline、循环播放；
 * prefers-reduced-motion 时不自动播，显示海报与播放按钮，由用户主动播放。
 */
export default function BrandVideo({ locale }: { locale: Locale }) {
  const isZh = locale !== "en";
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [near, setNear] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);

    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setNear(true);
      return () => mq.removeEventListener("change", onChange);
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "600px 0px" }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      mq.removeEventListener("change", onChange);
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !near) return;
    if (reduced) {
      video.pause();
      return;
    }
    video.play().catch(() => {
      /* 自动播放被浏览器拦截时保留海报与播放按钮 */
    });
  }, [near, reduced]);

  function togglePlay() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      setNear(true);
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }

  return (
    <section ref={sectionRef} className="fw-brand-film" aria-label={isZh ? "品牌片" : "Brand film"}>
      <div className="fw-wrap">
        <span className="fw-num fw-brand-film-kicker">DIANG INDUSTRY</span>
        <h2 className="fw-brand-film-title">
          {isZh ? "从选型到交付" : "From Selection to Delivery"}
        </h2>
        <p className="fw-brand-film-sub">
          {isZh
            ? "一站式消防救援装备服务。呼吸防护、个人防护、抢险救援与灭火装备，按分类浏览、按型号询价。"
            : "One-stop fire rescue equipment service. Respiratory protection, personal protective equipment, technical rescue and firefighting equipment — browse by category and request a quote by model."}
        </p>
        <div className="fw-brand-film-frame">
          <video
            ref={videoRef}
            className="fw-brand-film-video"
            poster="/video/brand-film-poster.jpg"
            muted
            loop
            playsInline
            preload="none"
            controls={reduced || playing}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            aria-label={
              isZh
                ? "上海帝昂实业品牌片：从选型到交付，一站式消防救援装备服务"
                : "DIANG INDUSTRY brand film: one-stop fire rescue equipment service, from selection to delivery"
            }
          >
            {near ? <source src="/video/brand-film.mp4" type="video/mp4" /> : null}
          </video>
          {!playing ? (
            <button
              type="button"
              className="fw-brand-film-play"
              onClick={togglePlay}
              aria-label={isZh ? "播放品牌片" : "Play brand film"}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M8 5v14l11-7z" fill="currentColor" />
              </svg>
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}

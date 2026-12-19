"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * 框架 toast：入场 300ms 上浮淡入（CSS @starting-style 给起始态），
 * 停留 3.2 秒后 150ms 淡出再卸载；连续触发先清旧定时器，
 * 不会被上一次的定时器提前清掉。首页与页脚共用一份逻辑。
 */
export function useFwToast() {
  const [toast, setToast] = useState("");
  const [leaving, setLeaving] = useState(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const showToast = useCallback(
    (message: string) => {
      clearTimers();
      setLeaving(false);
      setToast(message);
      timersRef.current = [
        window.setTimeout(() => setLeaving(true), 3200),
        window.setTimeout(() => {
          setToast("");
          setLeaving(false);
        }, 3350)
      ];
    },
    [clearTimers]
  );

  const toastNode = toast ? (
    <div className={`fw-toast${leaving ? "" : " show"}`} role="status">
      {toast}
    </div>
  ) : null;

  return { showToast, toastNode };
}

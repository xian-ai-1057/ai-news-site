"use client";

import { useSyncExternalStore } from "react";

type Theme = "light" | "dark";

const STORAGE_KEY = "ainews-theme-c";

/** 目前主題就是 <html data-theme>；用 MutationObserver 訂閱它的變化。 */
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

function readTheme(): Theme {
  return document.documentElement.getAttribute("data-theme") === "dark"
    ? "dark"
    : "light";
}

/** 伺服器端與 hydration 首繪一律以 light 佔位，避免 hydration mismatch。 */
function serverTheme(): Theme {
  return "light";
}

/**
 * 主題切換鈕（.cbtn）。點擊切換 <html data-theme> 並寫 localStorage。
 * 防閃爍 script（layout <head>）已在首繪前設好 data-theme；hydration 後
 * useSyncExternalStore 會改讀真實值。
 */
export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, readTheme, serverTheme);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
  }

  const isDark = theme === "dark";

  return (
    <button
      className="cbtn"
      onClick={toggle}
      title="切換主題"
      aria-label="切換主題"
      suppressHydrationWarning
    >
      {isDark ? (
        // 月亮（dark 時顯示）
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        </svg>
      ) : (
        // 太陽（light 時顯示）
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="12" r="4.5" />
          <path d="M12 2v3" />
          <path d="M12 19v3" />
          <path d="M2 12h3" />
          <path d="M19 12h3" />
          <path d="M4.9 4.9l2.1 2.1" />
          <path d="M17 17l2.1 2.1" />
          <path d="M19.1 4.9L17 7" />
          <path d="M7 17l-2.1 2.1" />
        </svg>
      )}
    </button>
  );
}

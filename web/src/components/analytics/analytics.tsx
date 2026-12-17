"use client";

import { Suspense, useEffect, useState } from "react";
import Script from "next/script";
import { usePathname, useSearchParams } from "next/navigation";
import { GA_MEASUREMENT_ID } from "@/lib/analytics";

const CONSENT_KEY = "analytics-consent"; // "granted" | "denied"

function isAdminPath(pathname: string): boolean {
  return pathname.replace(/\/$/, "").startsWith("/admin");
}

function isTestHost(): boolean {
  if (typeof window === "undefined") return true;
  const host = window.location.hostname;
  return host === "localhost" || host === "127.0.0.1" || host.endsWith(".local");
}

/** 每次路由切換（含首次進站）手動送出一次 page_view，避免 SPA 導覽重複計算或完全不計算。 */
function PageViewTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!GA_MEASUREMENT_ID || isTestHost() || isAdminPath(pathname)) return;
    if (typeof window.gtag !== "function") return;
    const query = searchParams.toString();
    window.gtag("event", "page_view", {
      page_path: query ? `${pathname}?${query}` : pathname,
      page_location: window.location.href,
      page_title: document.title,
    });
  }, [pathname, searchParams]);

  return null;
}

/**
 * 簡易的隱私同意橫幅：使用者還沒選擇「同意／拒絕」之前，完全不會載入 GA4
 * 的追蹤程式碼（gtag.js 也不會載入），符合「需要適當的隱私揭露或同意機制」
 * 的要求。選擇會記在瀏覽器的 localStorage，之後不會再重複詢問。
 */
function ConsentBanner({ onDecide }: { onDecide: (granted: boolean) => void }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 flex flex-col items-center gap-2 border-t border-deep-blue/15 bg-white/95 px-4 py-3 text-xs text-deep-blue/70 shadow-[0_-2px_12px_rgba(0,0,0,0.08)] backdrop-blur sm:flex-row sm:justify-between">
      <p className="max-w-2xl">
        本網站使用 Google Analytics 分析匿名的流量數據，協助了解訪客如何使用本站，不會蒐集您的帳密或個人敏感資料。
      </p>
      <div className="flex shrink-0 gap-2">
        <button
          type="button"
          onClick={() => onDecide(false)}
          className="rounded-lg border border-deep-blue/20 px-3 py-1.5 font-semibold text-deep-blue hover:bg-ice-blue/40"
        >
          拒絕
        </button>
        <button
          type="button"
          onClick={() => onDecide(true)}
          className="rounded-lg bg-deep-blue px-3 py-1.5 font-semibold text-white hover:opacity-90"
        >
          同意
        </button>
      </div>
    </div>
  );
}

export function Analytics() {
  const pathname = usePathname();
  const [consent, setConsent] = useState<"granted" | "denied" | null>(null);

  useEffect(() => {
    const stored = window.localStorage.getItem(CONSENT_KEY);
    if (stored === "granted" || stored === "denied") setConsent(stored);
  }, []);

  if (!GA_MEASUREMENT_ID || isAdminPath(pathname)) return null;

  function decide(granted: boolean) {
    const value = granted ? "granted" : "denied";
    window.localStorage.setItem(CONSENT_KEY, value);
    setConsent(value);
  }

  return (
    <>
      {consent === null && <ConsentBanner onDecide={decide} />}
      {consent === "granted" && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`} strategy="afterInteractive" />
          <Script id="ga4-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA_MEASUREMENT_ID}', { send_page_view: false });
            `}
          </Script>
          <Suspense fallback={null}>
            <PageViewTracker />
          </Suspense>
        </>
      )}
    </>
  );
}

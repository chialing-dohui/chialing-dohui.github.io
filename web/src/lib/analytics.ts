/**
 * GA4 事件追蹤的共用工具。
 *
 * 白話說明：這個網站現在還沒有接 GA4（您還沒建立 GA4 資源／提供 Measurement
 * ID），所以 GA_MEASUREMENT_ID 預設是 null，這種情況下 trackEvent 完全不會
 * 做任何事（不會報錯、也不會嘗試連線），網站功能不受影響。等您之後建立好
 * GA4 資源、把 Measurement ID 設進環境變數，事件追蹤就會自動開始運作，
 * 不需要改任何程式碼。設定方式見 PROJECT_PLAN.md「GA4 設定」一節。
 */
export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || null;

type GtagEventParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/** 本機開發／測試環境一律不送出真正的事件，避免污染正式的 GA4 數據。 */
function isTestEnvironment(): boolean {
  if (typeof window === "undefined") return true;
  const host = window.location.hostname;
  return host === "localhost" || host === "127.0.0.1" || host.endsWith(".local");
}

/**
 * 送出一個 GA4 自訂事件。沒有設定 GA_MEASUREMENT_ID、使用者尚未同意追蹤、
 * 或在本機測試環境時，安全地什麼都不做。
 */
export function trackEvent(name: string, params?: GtagEventParams): void {
  if (!GA_MEASUREMENT_ID) return;
  if (isTestEnvironment()) return;
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", name, params);
}

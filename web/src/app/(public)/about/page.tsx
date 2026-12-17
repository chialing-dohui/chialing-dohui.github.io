import { ChromeHeading } from "@/components/ui/chrome-heading";

/**
 * 關於我頁面——Phase 2 先放回現有網站(index.html)既有的真實自我介紹文字，
 * 版型留待 Phase 3 處理。內容來自 PROJECT_PLAN.md 第13.3節「可以直接保留的內容」。
 */
export default function AboutPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-4 px-5 py-10">
      <ChromeHeading as="h1" className="text-3xl">
        About Me
      </ChromeHeading>
      <p className="text-sm font-semibold text-deep-blue/70">
        Creative Strategist / Storyteller
      </p>
      <p className="text-sm leading-relaxed text-deep-blue/80">
        先理解觀眾，再想內容。把社群趨勢變成流量，進而把流量串接商業目標。短影音不是創造需求，而是放大原本就存在的東西。我的工作，是找到它值得被注意的地方，讓更多人看見、記住它，最後產生行動。
      </p>
    </div>
  );
}

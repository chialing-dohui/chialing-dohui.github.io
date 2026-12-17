import type { ReactNode } from "react";
import { ChromeHeading } from "./chrome-heading";
import { PixelStar } from "./pixel-star";

/** 首頁／列表頁共用的區塊外框：眉標 + Chrome 標題 + 說明文字 + 內容。 */
export function Section({
  id,
  eyebrow,
  title,
  description,
  star = false,
  children,
}: {
  id?: string;
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  star?: boolean;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          {eyebrow && (
            <p className="mb-1 font-mono text-[11px] uppercase tracking-[0.2em] text-chrome-dark">
              {eyebrow}
            </p>
          )}
          <ChromeHeading className="flex items-center gap-2 text-2xl sm:text-3xl">
            {star && <PixelStar className="text-chrome-dark" />}
            {title}
          </ChromeHeading>
          {description && <p className="mt-1 text-sm text-deep-blue/50">{description}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

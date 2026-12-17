import Image from "next/image";
import { RetroWindow } from "@/components/ui/retro-window";
import { InlineLinkText } from "@/components/about/inline-links";
import type { SiteProfile } from "@/types/database";

export function AboutMeSection({
  profile,
  as = "h3",
}: {
  profile: SiteProfile;
  /**
   * 姓名標題的 HTML 標籤層級：首頁已經用 SectionTitle 的 h2 當作「ABOUT ME」區塊標題，
   * 這裡預設用 h3 往下一層；獨立 /about 頁面的 SectionTitle 本身是整頁的 h1，
   * 這裡要改傳 h2，避免同一頁出現兩個 h1。
   */
  as?: "h2" | "h3";
}) {
  const Heading = as;

  return (
    <RetroWindow title="about_me.txt">
      <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start sm:gap-6">
        {profile.avatar_url && (
          <div className="relative w-32 shrink-0 sm:w-1/4">
            <Image
              src={profile.avatar_url}
              alt={`${profile.name_zh} 虛擬人物形象`}
              width={272}
              height={190}
              className="h-auto w-full object-contain"
              priority
            />
          </div>
        )}

        <div className="min-w-0 flex-1 space-y-3 text-left">
          <div>
            <Heading className="text-lg font-black text-deep-blue sm:text-xl">
              {profile.name_zh} {profile.name_en}
            </Heading>
            <p className="font-mono text-xs uppercase tracking-[0.15em] text-deep-blue/60">
              {profile.title_primary}
            </p>
            {profile.subtitle && <p className="text-xs text-deep-blue/50">{profile.subtitle}</p>}
          </div>

          <div className="space-y-2 text-sm leading-relaxed text-deep-blue/80">
            {profile.bio_paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            {profile.current_role_text && (
              <p>
                <InlineLinkText text={profile.current_role_text} />
              </p>
            )}
          </div>
        </div>
      </div>
    </RetroWindow>
  );
}

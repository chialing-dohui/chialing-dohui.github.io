import Image from "next/image";
import { RetroWindow } from "@/components/ui/retro-window";
import { InlineLinkText } from "@/components/about/inline-links";
import type { ProfileAward, SiteProfile } from "@/types/database";

export function AboutMeSection({
  profile,
  awards = [],
  as = "h3",
}: {
  profile: SiteProfile;
  /** 獲獎紀錄——沒有傳入時（例如還沒套用 profile_awards migration）就不顯示這段，不是錯誤。 */
  awards?: ProfileAward[];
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
      {/*
        桌機版：row 不再用 items-start（頂部對齊＋圖片欄位固定佔25%寬），改用預設的
        items-stretch，讓圖片欄位的高度自動等於右側文字欄位的實際高度，圖片本身用
        h-full＋w-auto＋object-contain「以高度為準」等比例縮放並置中，欄位寬度
        （sm:max-w-*）只設上限、不再強制撐滿25%，多餘空間自動留給文字。
        手機版：圖片欄位固定寬度在140~180px之間（w-40=160px），維持原圖比例。
        後台上傳新的人物圖片時套用的是同一份元件，自動套用相同尺寸限制。
      */}
      <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-stretch sm:gap-6">
        {profile.avatar_url && (
          <div className="relative w-40 shrink-0 sm:w-auto sm:max-w-[200px] sm:self-stretch">
            <Image
              src={profile.avatar_url}
              alt={`${profile.name_zh} 虛擬人物形象`}
              width={272}
              height={190}
              className="h-auto w-full object-contain sm:h-full sm:w-auto sm:max-w-full"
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
              <p key={i}>
                <InlineLinkText text={p} />
              </p>
            ))}
            {profile.current_role_text && (
              <p>
                <InlineLinkText text={profile.current_role_text} />
              </p>
            )}
          </div>

          {awards.length > 0 && (
            <div className="space-y-1.5 border-t border-deep-blue/10 pt-3">
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-deep-blue/50">
                Awards
              </p>
              <ul className="space-y-1">
                {awards.map((a) => (
                  <li key={a.id} className="flex items-start gap-1.5 text-sm text-deep-blue/80">
                    <span aria-hidden="true" className="mt-0.5 shrink-0">
                      🏆
                    </span>
                    <span>
                      {a.year && <span className="font-mono text-xs text-deep-blue/50">{a.year} · </span>}
                      <span className="font-semibold text-deep-blue">{a.organizer}</span> {a.name}
                      {a.link_url && (
                        <a
                          href={a.link_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ml-1 font-mono text-xs text-deep-blue/50 hover:underline"
                        >
                          →
                        </a>
                      )}
                      {a.description && <span className="block text-xs text-deep-blue/50">{a.description}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </RetroWindow>
  );
}

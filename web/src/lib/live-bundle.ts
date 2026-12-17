import { createClient } from "@/lib/supabase/client";
import { PROFILE_ID } from "@/lib/profile-constants";
import { SITE_SETTINGS_ID } from "@/lib/site-settings-constants";
import type {
  Category,
  Client as ClientRow,
  ContentType,
  Course,
  CourseSession,
  ProfileAward,
  ProfileCase,
  ProfileExperience,
  ProfileService,
  SiteProfile,
  SiteSettings,
  Work,
  WorkOutcome,
} from "@/types/database";
import type { ClientSummary } from "@/lib/works-data";
import type { AboutProfile } from "@/lib/profile-data";
import { localFallbackServices } from "@/lib/profile-data";
import type { CourseWithSessions } from "@/lib/courses-data";

export interface LiveBundle {
  works: Work[];
  categories: Category[];
  contentTypes: ContentType[];
  clients: ClientSummary[];
  workTags: Record<string, string[]>;
  workOutcomes: Record<string, WorkOutcome[]>;
  settings: SiteSettings | null;
  profile: AboutProfile | null;
  courses: CourseWithSessions[];
}

/**
 * 瀏覽器端「即時讀取」用——跟 works-data.ts／profile-data.ts／site-settings-data.ts
 * 裡建置階段用的版本刻意分開寫，因為行為規則不一樣：
 *
 *   建置階段（今天的既有邏輯）：查詢失敗或結果是空的 → 安全退回本機寫死的示範資料，
 *   目的是避免「Supabase 都還沒設定好」時整頁空白。
 *
 *   這裡（訪客在瀏覽器裡即時讀取）：查詢成功但結果是空陣列，代表「目前真的沒有
 *   已發佈的項目」（例如您在後台把所有作品都下架了），必須照實顯示空結果，
 *   絕對不能偷偷換成本機的8支示範作品——不然會變成「已下架的作品重新出現」。
 *   查詢真的失敗時（網路問題、連線中斷、資料庫暫時無法連線），這裡回傳
 *   undefined，由呼叫端（live-data-context.tsx）決定怎麼顯示——實際作法是
 *   「維持畫面上目前已經顯示的內容不變」，而不是整批清空或換回示範資料。
 *
 * 每個表都個別 try/catch：單一張表讀取失敗不應該讓其他已經成功的資料跟著消失。
 */
export async function fetchLiveBundle(): Promise<{ patch: Partial<LiveBundle>; failedTables: string[] }> {
  const supabase = createClient();
  const failedTables: string[] = [];

  async function safe<T>(table: string, run: () => Promise<T>): Promise<T | undefined> {
    try {
      return await run();
    } catch {
      failedTables.push(table);
      return undefined;
    }
  }

  const [
    works,
    categories,
    contentTypes,
    clientRows,
    workTagRows,
    workOutcomeRows,
    settings,
    profile,
    cases,
    experience,
    awards,
    services,
    courseRows,
    courseSessionRows,
  ] = await Promise.all([
      safe("works", async () => {
        const { data, error } = await supabase.from("works").select("*").eq("status", "published").limit(500);
        if (error) throw error;
        return (data ?? []) as Work[];
      }),
      safe("categories", async () => {
        const { data, error } = await supabase
          .from("categories")
          .select("*")
          .eq("is_visible", true)
          .order("sort_order");
        if (error) throw error;
        return (data ?? []) as Category[];
      }),
      safe("content_types", async () => {
        const { data, error } = await supabase
          .from("content_types")
          .select("*")
          .eq("is_visible", true)
          .order("sort_order");
        if (error) throw error;
        return (data ?? []) as ContentType[];
      }),
      safe("clients", async () => {
        const { data, error } = await supabase.from("clients").select("*").order("sort_order");
        if (error) throw error;
        return (data ?? []) as ClientRow[];
      }),
      safe("work_tags", async () => {
        const { data, error } = await supabase.from("work_tags").select("work_id, tags(name)");
        if (error) throw error;
        return (data ?? []) as unknown as { work_id: string; tags: { name: string } | null }[];
      }),
      safe("work_outcomes", async () => {
        const { data, error } = await supabase.from("work_outcomes").select("*").order("sort_order");
        if (error) throw error;
        return (data ?? []) as WorkOutcome[];
      }),
      safe("site_settings", async () => {
        const { data, error } = await supabase
          .from("site_settings")
          .select("*")
          .eq("id", SITE_SETTINGS_ID)
          .eq("status", "published")
          .maybeSingle<SiteSettings>();
        if (error) throw error;
        return data ?? null;
      }),
      safe("site_profile", async () => {
        const { data, error } = await supabase
          .from("site_profile")
          .select("*")
          .eq("id", PROFILE_ID)
          .eq("status", "published")
          .maybeSingle<SiteProfile>();
        if (error) throw error;
        return data ?? null;
      }),
      safe("profile_cases", async () => {
        const { data, error } = await supabase
          .from("profile_cases")
          .select("*")
          .eq("profile_id", PROFILE_ID)
          .order("sort_order");
        if (error) throw error;
        return (data ?? []) as ProfileCase[];
      }),
      safe("profile_experience", async () => {
        const { data, error } = await supabase
          .from("profile_experience")
          .select("*")
          .eq("profile_id", PROFILE_ID)
          .order("sort_order");
        if (error) throw error;
        return (data ?? []) as ProfileExperience[];
      }),
      safe("profile_awards", async () => {
        const { data, error } = await supabase
          .from("profile_awards")
          .select("*")
          .eq("profile_id", PROFILE_ID)
          .eq("is_visible", true)
          .order("sort_order");
        if (error) throw error;
        return (data ?? []) as ProfileAward[];
      }),
      safe("profile_services", async () => {
        const { data, error } = await supabase
          .from("profile_services")
          .select("*")
          .eq("profile_id", PROFILE_ID)
          .eq("is_visible", true)
          .order("sort_order");
        if (error) throw error;
        return (data ?? []) as ProfileService[];
      }),
      safe("courses", async () => {
        const { data, error } = await supabase.from("courses").select("*").eq("status", "published").order("sort_order");
        if (error) throw error;
        return (data ?? []) as Course[];
      }),
      safe("course_sessions", async () => {
        const { data, error } = await supabase
          .from("course_sessions")
          .select("*")
          .eq("is_public", true)
          .order("session_date")
          .order("start_time");
        if (error) throw error;
        return (data ?? []) as CourseSession[];
      }),
    ]);

  const patch: Partial<LiveBundle> = {};

  if (works !== undefined) patch.works = works;
  if (categories !== undefined) patch.categories = categories;
  if (contentTypes !== undefined) patch.contentTypes = contentTypes;
  if (workOutcomeRows !== undefined) {
    const workOutcomes: Record<string, WorkOutcome[]> = {};
    for (const row of workOutcomeRows) {
      (workOutcomes[row.work_id] ??= []).push(row);
    }
    patch.workOutcomes = workOutcomes;
  }
  if (workTagRows !== undefined) {
    const workTags: Record<string, string[]> = {};
    for (const row of workTagRows) {
      if (!row.tags?.name) continue;
      (workTags[row.work_id] ??= []).push(row.tags.name);
    }
    patch.workTags = workTags;
  }
  if (settings !== undefined) patch.settings = settings;

  // 業主卡片的「合作次數」是從目前「已發布」作品即時彙總出來的（不是寫死的數字），
  // 所以 works／clients 兩張表都要成功讀到，才重新計算、整批替換；
  // 只要有一張讀取失敗，寧可保留畫面上原本的業主清單，也不要用「新作品數＋舊業主
  // 清單」或「舊作品數＋新業主清單」這種兜出來、兩邊時間點對不上的結果。
  if (works !== undefined && clientRows !== undefined) {
    const counts = new Map<string, number>();
    for (const w of works) {
      if (!w.client_name) continue;
      counts.set(w.client_name, (counts.get(w.client_name) ?? 0) + 1);
    }
    const clientMetaByName = new Map(clientRows.map((c) => [c.name, c]));
    patch.clients = Array.from(counts.entries())
      .map(([name, workCount]) => {
        const meta = clientMetaByName.get(name);
        return {
          name,
          workCount,
          logoUrl: meta?.logo_url ?? null,
          showOnHomepage: meta?.show_on_homepage ?? true,
          sortOrder: meta?.sort_order ?? 0,
        };
      })
      .sort((a, b) => a.sortOrder - b.sortOrder || b.workCount - a.workCount || a.name.localeCompare(b.name));
  }

  // 「關於我」的主文、代表案例、經歷是三張分開的表，同樣只在三個都成功時才整批
  // 替換，避免「新的主文文字」配上「舊的代表案例清單」這種兜不起來的組合。
  if (profile !== undefined && cases !== undefined && experience !== undefined) {
    // awards 獨立判斷：profile_awards 這張表是後來才新增的，如果還沒執行對應的
    // migration（表不存在），讓它安全退回空陣列就好，不要因為這一張新表還沒
    // 就緒，連帶卡住「主文／代表案例／經歷」這三張早就存在的表的即時更新。
    //
    // services 不一樣：這六個標籤原本是寫死在首頁的真實內容，查詢真的失敗時
    // （services === undefined，表示 safe() 攔到例外，例如表不存在）要退回本機
    // 備援標籤，不能讓它變成空陣列、害訪客看到標籤整排消失；查詢成功但後台真的
    // 把全部標籤隱藏了（services 是長度 0 的陣列，不是 undefined）才照實顯示空。
    patch.profile = profile
      ? {
          profile,
          cases,
          experience,
          awards: awards ?? [],
          services: services !== undefined ? services : localFallbackServices(),
        }
      : null;
  }

  // courses／course_sessions 是兩張獨立的表，但要湊成一份「課程＋底下場次」的
  // 結構才有意義，所以要兩張都成功讀到才整批替換；跟 awards 一樣是後來才新增
  // 的功能，任一張表讀取失敗（例如 migration 尚未套用）就維持畫面原本顯示的
  // 內容不變，不會影響其他已經成功的資料。
  if (courseRows !== undefined && courseSessionRows !== undefined) {
    const sessionsByCourse = new Map<string, CourseSession[]>();
    for (const session of courseSessionRows) {
      const list = sessionsByCourse.get(session.course_id) ?? [];
      list.push(session);
      sessionsByCourse.set(session.course_id, list);
    }
    patch.courses = courseRows.map((course) => ({ ...course, sessions: sessionsByCourse.get(course.id) ?? [] }));
  }

  return { patch, failedTables };
}

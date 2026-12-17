import { createPublicClient } from "@/lib/supabase/public-client";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import type { Course, CourseSession } from "@/types/database";

export interface CourseWithSessions extends Course {
  sessions: CourseSession[];
}

/**
 * COURSES & WORKSHOPS 區塊資料——跟 profile-data.ts 的 awards 同一種設計：
 * 這是一個全新、可能尚未執行 migration 的功能，本機備援模式沒有對應的寫死
 * 示範課程可用，讀取失敗（資料庫尚未設定、migration 尚未套用、連線失敗）
 * 一律安全退回「沒有課程」，不拋出錯誤、不影響首頁其他區塊。
 *
 * 這裡只依「已發布」課程、「公開」場次撈出全部資料，不在這一層依日期篩選
 * 「已過期場次」——那個判斷需要用訪客當下的台灣時間，放在 courses-selectors.ts
 * 的 selectUpcomingSessions()，每次畫面渲染時都重新計算，不會因為這份靜態
 * 建置當下的資料是哪一天而卡住（避免網站隔了幾週才重新部署，場次卻用
 * 建置當天的「現在」判斷到期）。
 */
export async function getCourses(): Promise<{ data: CourseWithSessions[]; source: "supabase" | "local" }> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = createPublicClient();
      const { data: courseRows, error } = await supabase
        .from("courses")
        .select("*")
        .eq("status", "published")
        .order("sort_order");
      if (error) throw error;
      const courses = (courseRows ?? []) as Course[];
      if (courses.length === 0) return { data: [], source: "supabase" };

      const { data: sessionRows, error: sessionError } = await supabase
        .from("course_sessions")
        .select("*")
        .in(
          "course_id",
          courses.map((c) => c.id)
        )
        .eq("is_public", true)
        .order("session_date")
        .order("start_time");
      if (sessionError) throw sessionError;

      const sessionsByCourse = new Map<string, CourseSession[]>();
      for (const session of (sessionRows ?? []) as CourseSession[]) {
        const list = sessionsByCourse.get(session.course_id) ?? [];
        list.push(session);
        sessionsByCourse.set(session.course_id, list);
      }

      return {
        data: courses.map((course) => ({ ...course, sessions: sessionsByCourse.get(course.id) ?? [] })),
        source: "supabase",
      };
    } catch {
      // 資料庫尚未連接／courses migration 尚未套用／連線失敗：安全退回空陣列，
      // 前台直接不顯示 COURSES & WORKSHOPS 的課程卡片（企業講座區塊不受影響）。
    }
  }
  return { data: [], source: "local" };
}

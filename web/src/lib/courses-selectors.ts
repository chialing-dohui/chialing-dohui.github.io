import type { CourseSession, EnrollmentStatus } from "@/types/database";

const TAIPEI_TZ = "Asia/Taipei";

/** 以台灣時區判斷的「今天」（YYYY-MM-DD），跟 session_date 的字串格式一致，可以直接比大小。 */
function todayInTaipei(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TAIPEI_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/**
 * 只保留「今天（台灣時間）或之後」的場次，依開課日期由近到遠排序——已過期
 * 場次預設不顯示，但資料庫本身的紀錄不會被刪除，後台仍看得到全部場次。
 */
export function selectUpcomingSessions(sessions: CourseSession[]): CourseSession[] {
  const today = todayInTaipei();
  return sessions
    .filter((s) => s.session_date >= today)
    .sort((a, b) => a.session_date.localeCompare(b.session_date) || a.start_time.localeCompare(b.start_time));
}

export const COURSE_ENROLLMENT_BANNER_LABEL: Record<EnrollmentStatus, string> = {
  open: "現正開課中",
  full: "名額已滿",
  closed: "開課資訊整理中",
};

export const SESSION_ENROLLMENT_LABEL: Record<EnrollmentStatus, string> = {
  open: "招生中",
  full: "已額滿",
  closed: "已結束",
};

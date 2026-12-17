"use client";

import Image from "next/image";
import { RetroRankingWindow } from "@/components/ui/retro-ranking-window";
import { StampCard } from "@/components/ui/stamp-frame";
import { formatSessionDate, formatSessionTimeRange } from "@/lib/format";
import { COURSE_ENROLLMENT_BANNER_LABEL, SESSION_ENROLLMENT_LABEL, selectUpcomingSessions } from "@/lib/courses-selectors";
import { trackEvent } from "@/lib/analytics";
import { useLiveData } from "@/lib/live-data-context";
import type { CourseSession } from "@/types/database";

function venueLabel(session: CourseSession): string {
  if (!session.venue_name) return "場地待公布";
  return session.venue_address
    ? `${session.city}・${session.venue_name}（${session.venue_address}）`
    : `${session.city}・${session.venue_name}`;
}

/**
 * 首頁 COURSES & WORKSHOPS 區塊——放在 BROWSE BY CLIENT 下方、ABOUT ME 上方
 * （見 home-content.tsx）。課程卡片完全由後台「課程與講座管理」驅動，沒有
 * 課程時不顯示課程卡片；企業講座邀約區塊獨立於課程是否存在，只要後台
 * 「企業講座設定」開著就會顯示。
 */
export function CoursesWorkshopsSection() {
  const { bundle } = useLiveData();
  const courses = bundle.courses.filter((c) => c.status === "published");
  const settings = bundle.settings;
  const corporateEnabled = settings?.corporate_section_enabled ?? false;
  const corporateEmail = settings?.corporate_contact_email ?? null;

  if (courses.length === 0 && !(corporateEnabled && corporateEmail)) return null;

  return (
    <section id="courses-workshops" className="scroll-mt-24">
      <RetroRankingWindow titleKey="courses">
        <div className="space-y-6">
          {courses.map((course) => {
            const upcoming = selectUpcomingSessions(course.sessions);
            return (
              <StampCard
                key={course.id}
                className="overflow-hidden border border-deep-blue/20 bg-white hover:shadow-[0_12px_28px_-12px_rgba(32,45,115,0.35)]"
              >
                <div className="flex flex-col sm:flex-row">
                  <div className="relative aspect-[16/10] w-full shrink-0 bg-ice-blue/30 sm:aspect-auto sm:w-[40%]">
                    {course.cover_image_url ? (
                      <Image
                        src={course.cover_image_url}
                        alt={course.name}
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 100vw, 40vw"
                      />
                    ) : (
                      <div className="flex h-full min-h-[160px] items-center justify-center text-xs text-deep-blue/30">
                        尚無課程照片
                      </div>
                    )}
                    <span className="absolute left-3 top-3 rounded-full bg-deep-blue px-3 py-1 text-xs font-bold text-white shadow-chrome">
                      {COURSE_ENROLLMENT_BANNER_LABEL[course.enrollment_status]}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col gap-3 p-4 sm:p-6">
                    <div>
                      <h3 className="text-lg font-black text-deep-blue sm:text-xl">{course.name}</h3>
                      {course.subtitle && <p className="mt-1 text-sm text-deep-blue/70">{course.subtitle}</p>}
                    </div>

                    {(course.description || course.price_label) && (
                      <p className="text-sm text-deep-blue/60">
                        {course.description}
                        {course.description && course.price_label && "｜"}
                        {course.price_label}
                      </p>
                    )}

                    {upcoming.length > 0 && (
                      <div className="rounded-lg border border-deep-blue/10 bg-ice-blue/20 p-3">
                        <p className="mb-1.5 text-xs font-bold text-deep-blue/40">開課場次</p>
                        <div className="divide-y divide-deep-blue/10">
                          {upcoming.map((session) => (
                            <div
                              key={session.id}
                              className="flex flex-wrap items-center gap-x-2 gap-y-1 py-1.5 text-xs sm:text-sm"
                            >
                              <span className="whitespace-nowrap font-mono font-bold text-deep-blue">
                                {formatSessionDate(session.session_date)}
                              </span>
                              <span className="whitespace-nowrap font-mono text-deep-blue/70">
                                {formatSessionTimeRange(session.start_time, session.end_time)}
                              </span>
                              <span className="text-deep-blue/70">{venueLabel(session)}</span>
                              {session.enrollment_status !== "open" && (
                                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                                  {SESSION_ENROLLMENT_LABEL[session.enrollment_status]}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <a
                      href={course.signup_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackEvent("course_signup_click", { course_id: course.id, course_name: course.name })}
                      className="mt-auto w-full rounded-full border-2 border-deep-blue bg-deep-blue px-5 py-2.5 text-center text-sm font-bold text-white transition hover:opacity-90 sm:w-auto"
                    >
                      課程資訊與報名 →
                    </a>
                  </div>
                </div>
              </StampCard>
            );
          })}

          {corporateEnabled && corporateEmail && (
            <div className="flex flex-col items-start gap-3 rounded-xl border border-deep-blue/15 bg-ice-blue/20 p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm font-bold text-deep-blue">
                {settings?.corporate_service_name || "企業內訓・團體工作坊・講座邀約"}
              </p>
              <a
                href={`mailto:${corporateEmail}`}
                onClick={() => trackEvent("corporate_inquiry_click", { source: "home_courses" })}
                className="w-full shrink-0 rounded-full border-2 border-deep-blue px-5 py-2 text-center text-sm font-bold text-deep-blue transition hover:bg-ice-blue/40 sm:w-auto"
              >
                {settings?.corporate_button_text || "合作洽詢 →"}
              </a>
            </div>
          )}
        </div>
      </RetroRankingWindow>
    </section>
  );
}

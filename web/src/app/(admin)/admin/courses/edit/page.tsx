"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { useAdminQuery } from "@/lib/use-admin-query";
import { CourseForm } from "@/components/admin/course-form";
import type { Course, CourseSession } from "@/types/database";

async function fetchEditData(courseId: string | null) {
  const supabase = createClient();
  let course: Course | null = null;
  let sessions: CourseSession[] = [];
  if (courseId) {
    const [{ data: courseData, error: courseError }, { data: sessionRows, error: sessionError }] = await Promise.all([
      supabase.from("courses").select("*").eq("id", courseId).single(),
      supabase.from("course_sessions").select("*").eq("course_id", courseId).order("session_date"),
    ]);
    if (courseError) throw courseError;
    if (sessionError) throw sessionError;
    course = courseData as Course;
    sessions = (sessionRows ?? []) as CourseSession[];
  }
  return { course, sessions };
}

function EditCourseInner() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const { data, error, loading } = useAdminQuery(() => fetchEditData(id));

  if (!isSupabaseConfigured()) {
    return (
      <div className="text-sm text-deep-blue/60">
        尚未連接 Supabase 資料庫，請先依照 <code>supabase/README.md</code> 完成設定。
      </div>
    );
  }

  if (loading || !data) return <div className="text-sm text-deep-blue/40">讀取中...</div>;
  if (error) return <p className="text-xs text-red-600">讀取失敗：{error}（請確認 0014_courses migration 是否已套用）</p>;

  return <CourseForm initialCourse={data.course} initialSessions={data.sessions} />;
}

export default function EditCoursePage() {
  return (
    <Suspense fallback={<div className="text-sm text-deep-blue/40">讀取中...</div>}>
      <EditCourseInner />
    </Suspense>
  );
}

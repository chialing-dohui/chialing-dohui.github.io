"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { useAdminQuery } from "@/lib/use-admin-query";
import { WorkForm } from "@/components/admin/work-form";
import type { Category, Client, ContentType, Tag, Work, WorkTag } from "@/types/database";

async function fetchEditData(workId: string | null) {
  const supabase = createClient();
  const [{ data: categories }, { data: contentTypes }, { data: tags }, { data: clients }] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order"),
    supabase.from("content_types").select("*").order("sort_order"),
    supabase.from("tags").select("*").order("name"),
    supabase.from("clients").select("*").order("sort_order"),
  ]);

  let work: Work | null = null;
  let tagIds: string[] = [];
  if (workId) {
    const [{ data: workData, error: workError }, { data: workTags }] = await Promise.all([
      supabase.from("works").select("*").eq("id", workId).single(),
      supabase.from("work_tags").select("*").eq("work_id", workId),
    ]);
    if (workError) throw workError;
    work = workData as Work;
    tagIds = ((workTags ?? []) as WorkTag[]).map((t) => t.tag_id);
  }

  return {
    work,
    tagIds,
    categories: (categories ?? []) as Category[],
    contentTypes: (contentTypes ?? []) as ContentType[],
    tags: (tags ?? []) as Tag[],
    clients: (clients ?? []) as Client[],
  };
}

function EditWorkInner() {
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
  if (error) return <p className="text-xs text-red-600">讀取失敗：{error}</p>;

  return (
    <WorkForm
      initialWork={data.work}
      initialTagIds={data.tagIds}
      categories={data.categories}
      contentTypes={data.contentTypes}
      allTags={data.tags}
      clients={data.clients}
    />
  );
}

export default function EditWorkPage() {
  return (
    <Suspense fallback={<div className="text-sm text-deep-blue/40">讀取中...</div>}>
      <EditWorkInner />
    </Suspense>
  );
}

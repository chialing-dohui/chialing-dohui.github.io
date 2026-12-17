import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { LOCAL_SERIES, LOCAL_WORKS, type LocalWork } from "@/lib/data/local-works";
import type { Category, CategoryKey, ProjectSeries, Work } from "@/types/database";

const CATEGORY_SEED: Record<CategoryKey, Category> = {
  film_media: {
    id: "local-film_media",
    key: "film_media",
    display_name_short: "影視娛樂",
    display_name_full: "節目／影視推廣",
    sort_order: 1,
    created_at: "",
  },
  brand_commercial: {
    id: "local-brand_commercial",
    key: "brand_commercial",
    display_name_short: "品牌商業",
    display_name_full: "品牌／商業合作",
    sort_order: 2,
    created_at: "",
  },
  personal_life: {
    id: "local-personal_life",
    key: "personal_life",
    display_name_short: "個人生活",
    display_name_full: "個人／生活風格",
    sort_order: 3,
    created_at: "",
  },
  public_affairs: {
    id: "local-public_affairs",
    key: "public_affairs",
    display_name_short: "公共議題",
    display_name_full: "政策／公共議題",
    sort_order: 4,
    created_at: "",
  },
};

function localWorkToWork(w: LocalWork): Work {
  return {
    id: w.id,
    title: w.title,
    category_id: w.categoryKey ? CATEGORY_SEED[w.categoryKey].id : null,
    summary: w.summary,
    video_url: w.videoUrl,
    platform: w.platform,
    cover_image_url: w.coverImageUrl,
    published_at: w.publishedAt,
    published_at_precision: w.publishedAtPrecision,
    is_featured: w.isFeatured,
    project_type: w.projectType,
    series_id: w.seriesId,
    status: "published",
    client_name: w.clientName,
    view_count: w.viewCount,
    like_count: w.likeCount,
    comment_count: null,
    share_count: null,
    save_count: null,
    data_source: "manual",
    last_synced_at: null,
    display_order: 0,
    created_at: w.publishedAt,
    updated_at: w.publishedAt,
  };
}

function localSeriesToSeries(): ProjectSeries {
  return {
    id: LOCAL_SERIES.id,
    series_name: LOCAL_SERIES.seriesName,
    description: LOCAL_SERIES.description,
    cover_image_url: LOCAL_SERIES.coverImageUrl,
    status: "published",
    display_order: 0,
    created_at: "",
    updated_at: "",
  };
}

const ALL_LOCAL_WORKS = LOCAL_WORKS.map(localWorkToWork);

/**
 * 統一的作品資料存取層：Supabase 已連接且後台已發佈作品時，以 Supabase 為準；
 * 否則（尚未連接，或已連接但後台還沒發佈任何作品）自動退回本機真實資料
 * （8支作品，來自 migration-assets，不是示意圖的虛構內容），
 * 讓前台不需要等後台設定完成就能顯示真實作品。
 */
export async function getRankedWorks(limit = 10): Promise<{ works: Work[]; source: "supabase" | "local" }> {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("works")
      .select("*")
      .eq("status", "published")
      .order("view_count", { ascending: false })
      .limit(limit);
    if (data && data.length > 0) return { works: data as Work[], source: "supabase" };
  }
  const sorted = [...ALL_LOCAL_WORKS].sort((a, b) => b.view_count - a.view_count).slice(0, limit);
  return { works: sorted, source: "local" };
}

export async function getLatestWorks(limit = 4): Promise<{ works: Work[]; source: "supabase" | "local" }> {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("works")
      .select("*")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(limit);
    if (data && data.length > 0) return { works: data as Work[], source: "supabase" };
  }
  const sorted = [...ALL_LOCAL_WORKS]
    .sort((a, b) => new Date(b.published_at ?? 0).getTime() - new Date(a.published_at ?? 0).getTime())
    .slice(0, limit);
  return { works: sorted, source: "local" };
}

export async function getFeaturedWorks(limit = 6): Promise<{ works: Work[]; source: "supabase" | "local" }> {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("works")
      .select("*")
      .eq("status", "published")
      .eq("is_featured", true)
      .order("display_order")
      .limit(limit);
    if (data && data.length > 0) return { works: data as Work[], source: "supabase" };
  }
  const featured = ALL_LOCAL_WORKS.filter((w) => w.is_featured).slice(0, limit);
  return { works: featured, source: "local" };
}

/** 全站所有已發佈作品（依瀏覽數排序），業主索引統計與「作品總覽」頁共用這份資料。 */
export async function getAllWorks(): Promise<{ works: Work[]; source: "supabase" | "local" }> {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("works")
      .select("*")
      .eq("status", "published")
      .order("view_count", { ascending: false })
      .limit(500);
    if (data && data.length > 0) return { works: data as Work[], source: "supabase" };
  }
  const sorted = [...ALL_LOCAL_WORKS].sort((a, b) => b.view_count - a.view_count);
  return { works: sorted, source: "local" };
}

export interface ClientSummary {
  name: string;
  workCount: number;
}

/**
 * 業主索引——直接從作品的 client_name 欄位即時聚合計算真實合作次數，
 * 不是示意圖裡的虛構數字；後台新增/修改作品的 client_name 後，這裡會自動更新。
 * 不需要新增任何資料庫欄位或資料表。
 */
export async function getClients(): Promise<{ clients: ClientSummary[]; source: "supabase" | "local" }> {
  const { works, source } = await getAllWorks();
  const counts = new Map<string, number>();
  for (const w of works) {
    if (!w.client_name) continue;
    counts.set(w.client_name, (counts.get(w.client_name) ?? 0) + 1);
  }
  const clients = Array.from(counts.entries())
    .map(([name, workCount]) => ({ name, workCount }))
    .sort((a, b) => b.workCount - a.workCount || a.name.localeCompare(b.name));
  return { clients, source };
}

export async function getWorksByClient(
  clientName: string
): Promise<{ works: Work[]; source: "supabase" | "local" }> {
  const { works, source } = await getAllWorks();
  return { works: works.filter((w) => w.client_name === clientName), source };
}

export async function getCategories(): Promise<{ categories: Category[]; source: "supabase" | "local" }> {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data } = await supabase.from("categories").select("*").order("sort_order");
    if (data && data.length > 0) return { categories: data as Category[], source: "supabase" };
  }
  return {
    categories: Object.values(CATEGORY_SEED).sort((a, b) => a.sort_order - b.sort_order),
    source: "local",
  };
}

export async function getCategoryByKey(
  key: string
): Promise<{ category: Category | null; source: "supabase" | "local" }> {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data } = await supabase.from("categories").select("*").eq("key", key).maybeSingle<Category>();
    if (data) return { category: data, source: "supabase" };
  }
  const local = (CATEGORY_SEED as Record<string, Category>)[key] ?? null;
  return { category: local, source: "local" };
}

export async function getWorksByCategory(
  category: Category,
  source: "supabase" | "local"
): Promise<Work[]> {
  if (source === "supabase") {
    const supabase = await createClient();
    const { data } = await supabase
      .from("works")
      .select("*")
      .eq("status", "published")
      .eq("category_id", category.id)
      .order("view_count", { ascending: false });
    return (data ?? []) as Work[];
  }
  return ALL_LOCAL_WORKS.filter((w) => w.category_id === category.id).sort((a, b) => b.view_count - a.view_count);
}

export async function getWorkById(id: string): Promise<Work | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("works")
      .select("*")
      .eq("id", id)
      .eq("status", "published")
      .maybeSingle<Work>();
    if (data) return data;
  }
  return ALL_LOCAL_WORKS.find((w) => w.id === id) ?? null;
}

export async function getSeriesById(
  id: string
): Promise<{ series: ProjectSeries | null; source: "supabase" | "local" }> {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("project_series")
      .select("*")
      .eq("id", id)
      .eq("status", "published")
      .maybeSingle<ProjectSeries>();
    if (data) return { series: data, source: "supabase" };
  }
  if (id === LOCAL_SERIES.id) return { series: localSeriesToSeries(), source: "local" };
  return { series: null, source: "local" };
}

export async function getPublishedSeriesList(
  limit = 6
): Promise<{ series: ProjectSeries[]; source: "supabase" | "local" }> {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("project_series")
      .select("*")
      .eq("status", "published")
      .order("display_order")
      .limit(limit);
    if (data && data.length > 0) return { series: data as ProjectSeries[], source: "supabase" };
  }
  return { series: [localSeriesToSeries()], source: "local" };
}

export function getLocalSeriesWorks(seriesId: string): Work[] {
  return ALL_LOCAL_WORKS.filter((w) => w.series_id === seriesId);
}

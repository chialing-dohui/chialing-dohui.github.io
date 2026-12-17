import { createPublicClient } from "@/lib/supabase/public-client";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { LOCAL_SERIES, LOCAL_WORKS, type LocalWork } from "@/lib/data/local-works";
import { selectByPrimaryViewCount, selectLatestWorks, selectRankedWorks } from "@/lib/works-selectors";
import type {
  Category,
  CategoryKey,
  ContentType,
  ContentTypeKey,
  ProjectSeries,
  Work,
  WorkOutcome,
} from "@/types/database";

const CONTENT_TYPE_SEED: Record<ContentTypeKey, ContentType> = {
  creative_concepts: {
    id: "local-creative_concepts",
    key: "creative_concepts",
    name_zh: "創意企劃",
    name_en: "Creative Concepts",
    icon: "✦",
    sort_order: 1,
    is_visible: true,
    created_at: "",
    updated_at: "",
  },
  commercial_ads: {
    id: "local-commercial_ads",
    key: "commercial_ads",
    name_zh: "商業廣告／導購",
    name_en: "Commercial Ads",
    icon: "▲",
    sort_order: 2,
    is_visible: true,
    created_at: "",
    updated_at: "",
  },
  brand_product: {
    id: "local-brand_product",
    key: "brand_product",
    name_zh: "品牌／產品開箱",
    name_en: "Brand & Product",
    icon: "◆",
    sort_order: 3,
    is_visible: true,
    created_at: "",
    updated_at: "",
  },
  lifestyle: {
    id: "local-lifestyle",
    key: "lifestyle",
    name_zh: "人物／生活紀實",
    name_en: "Lifestyle",
    icon: "○",
    sort_order: 4,
    is_visible: true,
    created_at: "",
    updated_at: "",
  },
  events_bts: {
    id: "local-events_bts",
    key: "events_bts",
    name_zh: "活動／幕後花絮",
    name_en: "Events & BTS",
    icon: "▣",
    sort_order: 5,
    is_visible: true,
    created_at: "",
    updated_at: "",
  },
  explainers: {
    id: "local-explainers",
    key: "explainers",
    name_zh: "知識／議題解說",
    name_en: "Explainers",
    icon: "ℹ",
    sort_order: 6,
    is_visible: true,
    created_at: "",
    updated_at: "",
  },
  interviews: {
    id: "local-interviews",
    key: "interviews",
    name_zh: "訪談／人物故事",
    name_en: "Interviews & Stories",
    icon: "✎",
    sort_order: 7,
    is_visible: true,
    created_at: "",
    updated_at: "",
  },
};

/** work.id → 次要內容標籤（本機備援用；Supabase 模式則直接查 work_tags／tags）。 */
const LOCAL_WORK_SECONDARY_TAGS: Record<string, string[]> = Object.fromEntries(
  LOCAL_WORKS.map((w) => [w.id, w.secondaryTags])
);

const CATEGORY_SEED: Record<CategoryKey, Category> = {
  film_media: {
    id: "local-film_media",
    key: "film_media",
    display_name_short: "影視娛樂",
    display_name_full: "節目／影視推廣",
    sort_order: 1,
    is_visible: true,
    created_at: "",
  },
  brand_commercial: {
    id: "local-brand_commercial",
    key: "brand_commercial",
    display_name_short: "品牌商業",
    display_name_full: "品牌／商業合作",
    sort_order: 2,
    is_visible: true,
    created_at: "",
  },
  personal_life: {
    id: "local-personal_life",
    key: "personal_life",
    display_name_short: "個人生活",
    display_name_full: "個人／生活風格",
    sort_order: 3,
    is_visible: true,
    created_at: "",
  },
  public_affairs: {
    id: "local-public_affairs",
    key: "public_affairs",
    display_name_short: "公共議題",
    display_name_full: "政策／公共議題",
    sort_order: 4,
    is_visible: true,
    created_at: "",
  },
};

function localWorkToWork(w: LocalWork): Work {
  return {
    id: w.id,
    title: w.title,
    category_id: w.categoryKey ? CATEGORY_SEED[w.categoryKey].id : null,
    primary_content_type_id: w.primaryContentTypeKey ? CONTENT_TYPE_SEED[w.primaryContentTypeKey].id : null,
    summary: w.summary,
    instagram_url: w.instagramUrl,
    instagram_view_count: w.instagramViewCount,
    instagram_data_source: w.instagramDataSource,
    instagram_last_synced_at: null,
    instagram_status: "public",
    youtube_url: w.youtubeUrl,
    youtube_view_count: w.youtubeViewCount,
    youtube_data_source: w.youtubeDataSource,
    youtube_last_synced_at: null,
    youtube_status: "public",
    other_url: w.otherUrl,
    manual_historical_view_count: null,
    cover_image_url: w.coverImageUrl,
    published_at: w.publishedAt,
    published_at_precision: w.publishedAtPrecision,
    is_featured: w.isFeatured,
    project_type: w.projectType,
    series_id: w.seriesId,
    status: "published",
    client_name: w.clientName,
    like_count: w.likeCount,
    comment_count: null,
    share_count: null,
    save_count: null,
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
/**
 * REELS RANKING 排行榜：固定依 Instagram 瀏覽數排序（不是「目前最高的任一平台數據」），
 * 只有 instagram_view_count 有值（不論是 API 同步或手動輸入）的作品才會進榜；
 * 純 YouTube、完全沒有數據的作品不會出現在這裡，但仍會出現在近期作品／全部作品等其他區塊。
 */
export async function getRankedWorks(limit = 10): Promise<{ works: Work[]; source: "supabase" | "local" }> {
  if (isSupabaseConfigured()) {
    const supabase = createPublicClient();
    const { data } = (await supabase
      .from("works")
      .select("*")
      .eq("status", "published")
      .not("instagram_view_count", "is", null)
      .order("instagram_view_count", { ascending: false })
      .limit(limit)) as { data: Work[] | null };
    if (data && data.length > 0) return { works: data, source: "supabase" };
  }
  return { works: selectRankedWorks(ALL_LOCAL_WORKS, limit), source: "local" };
}

export async function getLatestWorks(limit = 4): Promise<{ works: Work[]; source: "supabase" | "local" }> {
  if (isSupabaseConfigured()) {
    const supabase = createPublicClient();
    const { data } = await supabase
      .from("works")
      .select("*")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(limit);
    if (data && data.length > 0) return { works: data as Work[], source: "supabase" };
  }
  return { works: selectLatestWorks(ALL_LOCAL_WORKS, limit), source: "local" };
}

export async function getFeaturedWorks(limit = 6): Promise<{ works: Work[]; source: "supabase" | "local" }> {
  if (isSupabaseConfigured()) {
    const supabase = createPublicClient();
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

/**
 * 全站所有已發佈作品，業主索引統計與「作品總覽」頁共用這份資料。
 * 預設排序依「代表瀏覽數」（Instagram優先，沒有的話用YouTube，見 primaryViewCount）由高到低——
 * 這裡不像 getRankedWorks 限定只看 Instagram，因為這是全部作品的總覽，不是排行榜。
 */
export async function getAllWorks(): Promise<{ works: Work[]; source: "supabase" | "local" }> {
  if (isSupabaseConfigured()) {
    const supabase = createPublicClient();
    const { data } = await supabase.from("works").select("*").eq("status", "published").limit(500);
    if (data && data.length > 0) {
      return { works: selectByPrimaryViewCount(data as Work[]), source: "supabase" };
    }
  }
  return { works: selectByPrimaryViewCount(ALL_LOCAL_WORKS), source: "local" };
}

export interface ClientSummary {
  name: string;
  workCount: number;
  logoUrl: string | null;
  showOnHomepage: boolean;
  sortOrder: number;
}

/**
 * 業主索引——合作次數一律從作品的 client_name 欄位即時聚合計算（真實數字，
 * 後台新增/修改作品的 client_name 後自動更新，不需要手動維護）；Logo／排序／
 * 首頁顯示設定則讀自 clients 表（0008_clients_and_settings.sql）。
 * Supabase 尚未連接，或 clients 表還沒有這個業主的設定列時，安全退回
 * 「沒有Logo、依作品數排序、首頁顯示」的預設值，不會讓業主區塊空白。
 */
export async function getClients(): Promise<{ clients: ClientSummary[]; source: "supabase" | "local" }> {
  const { works, source } = await getAllWorks();
  const counts = new Map<string, number>();
  for (const w of works) {
    if (!w.client_name) continue;
    counts.set(w.client_name, (counts.get(w.client_name) ?? 0) + 1);
  }

  let clientMeta = new Map<string, { logoUrl: string | null; showOnHomepage: boolean; sortOrder: number }>();
  if (isSupabaseConfigured()) {
    const supabase = createPublicClient();
    const { data } = await supabase.from("clients").select("*");
    if (data) {
      clientMeta = new Map(
        (data as { name: string; logo_url: string | null; show_on_homepage: boolean; sort_order: number }[]).map(
          (c) => [c.name, { logoUrl: c.logo_url, showOnHomepage: c.show_on_homepage, sortOrder: c.sort_order }]
        )
      );
    }
  }

  const clients = Array.from(counts.entries())
    .map(([name, workCount]) => {
      const meta = clientMeta.get(name);
      return {
        name,
        workCount,
        logoUrl: meta?.logoUrl ?? null,
        showOnHomepage: meta?.showOnHomepage ?? true,
        sortOrder: meta?.sortOrder ?? 0,
      };
    })
    .sort((a, b) => a.sortOrder - b.sortOrder || b.workCount - a.workCount || a.name.localeCompare(b.name));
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
    const supabase = createPublicClient();
    const { data } = await supabase
      .from("categories")
      .select("*")
      .eq("is_visible", true)
      .order("sort_order");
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
    const supabase = createPublicClient();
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
    const supabase = createPublicClient();
    const { data } = await supabase
      .from("works")
      .select("*")
      .eq("status", "published")
      .eq("category_id", category.id);
    return selectByPrimaryViewCount((data ?? []) as Work[]);
  }
  return selectByPrimaryViewCount(ALL_LOCAL_WORKS.filter((w) => w.category_id === category.id));
}

/**
 * BROWSE BY CONTENT——跟產業分類、業主完全獨立的第三套分類系統（PROJECT_PLAN.md 第20節）。
 * 預設只回傳「顯示中」（is_visible）的類型，後台管理頁需要看到隱藏的類型時另外處理。
 */
export async function getContentTypes(): Promise<{ contentTypes: ContentType[]; source: "supabase" | "local" }> {
  if (isSupabaseConfigured()) {
    const supabase = createPublicClient();
    const { data } = await supabase
      .from("content_types")
      .select("*")
      .eq("is_visible", true)
      .order("sort_order");
    if (data && data.length > 0) return { contentTypes: data as ContentType[], source: "supabase" };
  }
  return {
    contentTypes: Object.values(CONTENT_TYPE_SEED).sort((a, b) => a.sort_order - b.sort_order),
    source: "local",
  };
}

export async function getContentTypeByKey(
  key: string
): Promise<{ contentType: ContentType | null; source: "supabase" | "local" }> {
  if (isSupabaseConfigured()) {
    const supabase = createPublicClient();
    const { data } = await supabase
      .from("content_types")
      .select("*")
      .eq("key", key)
      .maybeSingle<ContentType>();
    if (data) return { contentType: data, source: "supabase" };
  }
  const local = (CONTENT_TYPE_SEED as Record<string, ContentType>)[key] ?? null;
  return { contentType: local, source: "local" };
}

export async function getWorksByContentType(
  contentType: ContentType,
  source: "supabase" | "local"
): Promise<Work[]> {
  if (source === "supabase") {
    const supabase = createPublicClient();
    const { data } = await supabase
      .from("works")
      .select("*")
      .eq("status", "published")
      .eq("primary_content_type_id", contentType.id);
    return selectByPrimaryViewCount((data ?? []) as Work[]);
  }
  return selectByPrimaryViewCount(ALL_LOCAL_WORKS.filter((w) => w.primary_content_type_id === contentType.id));
}

/** 作品詳情頁用：該作品的次要內容標籤（例如 Cover、二創、品牌日常）。 */
export async function getWorkTags(workId: string): Promise<string[]> {
  if (isSupabaseConfigured()) {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("work_tags")
      .select("tag_id, tags(name)")
      .eq("work_id", workId);
    if (!error && data) {
      return (data as unknown as { tags: { name: string } | null }[])
        .map((row) => row.tags?.name)
        .filter((name): name is string => Boolean(name));
    }
  }
  return LOCAL_WORK_SECONDARY_TAGS[workId] ?? [];
}

/** 跟 getWorkTags 一樣的資料，一次撈全部作品的——給建置階段的 seed 用，跟即時資料的 workTags 形狀一致。 */
export async function getAllWorkTags(): Promise<Record<string, string[]>> {
  if (isSupabaseConfigured()) {
    const supabase = createPublicClient();
    const { data, error } = await supabase.from("work_tags").select("work_id, tags(name)");
    if (!error && data) {
      const result: Record<string, string[]> = {};
      for (const row of data as unknown as { work_id: string; tags: { name: string } | null }[]) {
        if (!row.tags?.name) continue;
        (result[row.work_id] ??= []).push(row.tags.name);
      }
      return result;
    }
  }
  return LOCAL_WORK_SECONDARY_TAGS;
}

/** 作品詳情頁用：專案成果條列——目前只有 Supabase 後台能編輯，本機備援資料沒有這份細節。 */
export async function getAllWorkOutcomes(): Promise<Record<string, WorkOutcome[]>> {
  if (isSupabaseConfigured()) {
    const supabase = createPublicClient();
    const { data, error } = await supabase.from("work_outcomes").select("*").order("sort_order");
    if (!error && data) {
      const result: Record<string, WorkOutcome[]> = {};
      for (const row of data as WorkOutcome[]) {
        (result[row.work_id] ??= []).push(row);
      }
      return result;
    }
  }
  return {};
}

export async function getWorkById(id: string): Promise<Work | null> {
  if (isSupabaseConfigured()) {
    const supabase = createPublicClient();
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
    const supabase = createPublicClient();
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
    const supabase = createPublicClient();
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

/**
 * 手寫的資料庫型別，對應 supabase/migrations/0001_init_schema.sql。
 *
 * 之後若用 Supabase CLI 產生正式的型別（`supabase gen types typescript`），
 * 可以直接取代這個檔案；在那之前先手動維護，確保跟 PROJECT_PLAN.md 第5節同步。
 */

export type CategoryKey =
  | "film_media"
  | "brand_commercial"
  | "personal_life"
  | "public_affairs";

export type Platform = "Instagram" | "YouTube" | "TikTok" | "Other";
export type ContentStatus = "draft" | "published";
export type ProjectType = "standard" | "special_project";
export type DataSource = "manual" | "api_auto";
export type DatePrecision = "day" | "month" | "year";
export type OutcomeCategory =
  | "project_goal"
  | "creative_strategy"
  | "my_role"
  | "actual_result"
  | "highlight";

export interface Category {
  id: string;
  key: CategoryKey;
  display_name_short: string;
  display_name_full: string;
  sort_order: number;
  created_at: string;
}

export interface Tag {
  id: string;
  name: string;
  created_at: string;
}

export interface ProjectSeries {
  id: string;
  series_name: string;
  description: string | null;
  cover_image_url: string | null;
  status: ContentStatus;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface SeriesImage {
  id: string;
  series_id: string;
  image_url: string;
  caption: string | null;
  sort_order: number;
  created_at: string;
}

export interface Work {
  id: string;
  title: string;
  category_id: string | null;
  summary: string | null;
  video_url: string;
  platform: Platform;
  cover_image_url: string | null;
  published_at: string | null;
  published_at_precision: DatePrecision | null;
  is_featured: boolean;
  project_type: ProjectType;
  series_id: string | null;
  status: ContentStatus;
  client_name: string | null;
  view_count: number;
  like_count: number | null;
  comment_count: number | null;
  share_count: number | null;
  save_count: number | null;
  data_source: DataSource;
  last_synced_at: string | null;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface WorkOutcome {
  id: string;
  work_id: string;
  category: OutcomeCategory;
  content: string;
  sort_order: number;
  created_at: string;
}

export interface WorkMetricsHistory {
  id: string;
  work_id: string;
  recorded_at: string;
  view_count: number | null;
  like_count: number | null;
  comment_count: number | null;
  share_count: number | null;
  save_count: number | null;
  data_source: DataSource;
}

/** Supabase JS client 的 generic Database 型別（簡化版，夠用即可） */
export interface Database {
  public: {
    Tables: {
      categories: { Row: Category; Insert: Partial<Category>; Update: Partial<Category> };
      tags: { Row: Tag; Insert: Partial<Tag>; Update: Partial<Tag> };
      project_series: { Row: ProjectSeries; Insert: Partial<ProjectSeries>; Update: Partial<ProjectSeries> };
      works: { Row: Work; Insert: Partial<Work>; Update: Partial<Work> };
      work_outcomes: { Row: WorkOutcome; Insert: Partial<WorkOutcome>; Update: Partial<WorkOutcome> };
      series_images: { Row: SeriesImage; Insert: Partial<SeriesImage>; Update: Partial<SeriesImage> };
      work_metrics_history: {
        Row: WorkMetricsHistory;
        Insert: Partial<WorkMetricsHistory>;
        Update: Partial<WorkMetricsHistory>;
      };
    };
  };
}

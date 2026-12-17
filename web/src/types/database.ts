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

/** BROWSE BY CONTENT 七大內容類型——跟 CategoryKey（產業）、業主名稱完全獨立的第三套分類。 */
export type ContentTypeKey =
  | "creative_concepts"
  | "commercial_ads"
  | "brand_product"
  | "lifestyle"
  | "events_bts"
  | "explainers"
  | "interviews";

export type MetricsPlatform = "instagram" | "youtube";
export type ContentStatus = "draft" | "published";
export type PlatformStatus = "public" | "archived" | "private";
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
  is_visible: boolean;
  created_at: string;
}

export interface Tag {
  id: string;
  name: string;
  created_at: string;
}

export interface WorkTag {
  work_id: string;
  tag_id: string;
}

export interface ContentType {
  id: string;
  key: ContentTypeKey;
  name_zh: string;
  name_en: string;
  icon: string | null;
  sort_order: number;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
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
  primary_content_type_id: string | null;
  summary: string | null;
  instagram_url: string | null;
  instagram_view_count: number | null;
  instagram_data_source: DataSource | null;
  instagram_last_synced_at: string | null;
  instagram_status: PlatformStatus;
  youtube_url: string | null;
  youtube_view_count: number | null;
  youtube_data_source: DataSource | null;
  youtube_last_synced_at: string | null;
  youtube_status: PlatformStatus;
  other_url: string | null;
  /** 不綁定平台的手動歷史觀看數（典藏／下架作品用），跟IG／YT觀看數分開計算顯示。 */
  manual_historical_view_count: number | null;
  cover_image_url: string | null;
  published_at: string | null;
  published_at_precision: DatePrecision | null;
  is_featured: boolean;
  project_type: ProjectType;
  series_id: string | null;
  status: ContentStatus;
  client_name: string | null;
  like_count: number | null;
  comment_count: number | null;
  share_count: number | null;
  save_count: number | null;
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
  platform: MetricsPlatform;
  recorded_at: string;
  view_count: number | null;
  like_count: number | null;
  comment_count: number | null;
  share_count: number | null;
  save_count: number | null;
  data_source: DataSource;
}

export interface SiteProfile {
  id: string;
  name_zh: string;
  name_en: string;
  title_primary: string;
  subtitle: string | null;
  bio_paragraphs: string[];
  current_role_text: string | null;
  avatar_url: string | null;
  status: ContentStatus;
  created_at: string;
  updated_at: string;
}

export interface ProfileCase {
  id: string;
  profile_id: string;
  label: string;
  sort_order: number;
  created_at: string;
}

export interface ProfileExperience {
  id: string;
  profile_id: string;
  content: string;
  sort_order: number;
  created_at: string;
}

export interface ProfileAward {
  id: string;
  profile_id: string;
  name: string;
  organizer: string;
  year: number | null;
  description: string | null;
  link_url: string | null;
  sort_order: number;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProfileService {
  id: string;
  profile_id: string;
  label: string;
  href: string;
  sort_order: number;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
}

export interface SiteSettings {
  id: string;
  nav_courses_label: string;
  announcement_enabled: boolean;
  announcement_text: string | null;
  announcement_url: string | null;
  contact_tagline: string | null;
  contact_email: string | null;
  contact_instagram_url: string | null;
  contact_threads_url: string | null;
  ranking_display_count: number;
  latest_display_count: number;
  contact_intro_text: string | null;
  contact_tags: string[];
  corporate_section_enabled: boolean;
  corporate_service_name: string | null;
  corporate_contact_email: string | null;
  corporate_button_text: string | null;
  status: ContentStatus;
  created_at: string;
  updated_at: string;
}

export type EnrollmentStatus = "open" | "full" | "closed";
export type CourseStatus = "draft" | "published" | "hidden";

export interface Course {
  id: string;
  name: string;
  subtitle: string | null;
  description: string | null;
  cover_image_url: string | null;
  price_label: string | null;
  signup_url: string;
  enrollment_status: EnrollmentStatus;
  sort_order: number;
  status: CourseStatus;
  created_at: string;
  updated_at: string;
}

export interface CourseSession {
  id: string;
  course_id: string;
  session_date: string;
  start_time: string;
  end_time: string;
  city: string;
  venue_name: string | null;
  venue_address: string | null;
  enrollment_status: EnrollmentStatus;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface Client {
  id: string;
  name: string;
  logo_url: string | null;
  sort_order: number;
  show_on_homepage: boolean;
  created_at: string;
  updated_at: string;
}

/** Supabase JS client 的 generic Database 型別（簡化版，夠用即可） */
export interface Database {
  public: {
    Tables: {
      categories: { Row: Category; Insert: Partial<Category>; Update: Partial<Category> };
      tags: { Row: Tag; Insert: Partial<Tag>; Update: Partial<Tag> };
      work_tags: { Row: WorkTag; Insert: Partial<WorkTag>; Update: Partial<WorkTag> };
      content_types: { Row: ContentType; Insert: Partial<ContentType>; Update: Partial<ContentType> };
      project_series: { Row: ProjectSeries; Insert: Partial<ProjectSeries>; Update: Partial<ProjectSeries> };
      works: { Row: Work; Insert: Partial<Work>; Update: Partial<Work> };
      work_outcomes: { Row: WorkOutcome; Insert: Partial<WorkOutcome>; Update: Partial<WorkOutcome> };
      series_images: { Row: SeriesImage; Insert: Partial<SeriesImage>; Update: Partial<SeriesImage> };
      work_metrics_history: {
        Row: WorkMetricsHistory;
        Insert: Partial<WorkMetricsHistory>;
        Update: Partial<WorkMetricsHistory>;
      };
      site_profile: { Row: SiteProfile; Insert: Partial<SiteProfile>; Update: Partial<SiteProfile> };
      profile_cases: { Row: ProfileCase; Insert: Partial<ProfileCase>; Update: Partial<ProfileCase> };
      profile_experience: {
        Row: ProfileExperience;
        Insert: Partial<ProfileExperience>;
        Update: Partial<ProfileExperience>;
      };
      profile_awards: { Row: ProfileAward; Insert: Partial<ProfileAward>; Update: Partial<ProfileAward> };
      site_settings: { Row: SiteSettings; Insert: Partial<SiteSettings>; Update: Partial<SiteSettings> };
      clients: { Row: Client; Insert: Partial<Client>; Update: Partial<Client> };
      courses: { Row: Course; Insert: Partial<Course>; Update: Partial<Course> };
      course_sessions: { Row: CourseSession; Insert: Partial<CourseSession>; Update: Partial<CourseSession> };
      profile_services: { Row: ProfileService; Insert: Partial<ProfileService>; Update: Partial<ProfileService> };
    };
  };
}

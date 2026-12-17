import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { StampFrame } from "@/components/ui/stamp-frame";
import { LiveDataProvider } from "@/lib/live-data-context";
import {
  getAllWorkOutcomes,
  getAllWorks,
  getAllWorkTags,
  getCategories,
  getClients,
  getContentTypes,
} from "@/lib/works-data";
import { getAboutProfile } from "@/lib/profile-data";
import { getSiteSettings } from "@/lib/site-settings-data";
import { getCourses } from "@/lib/courses-data";
import type { LiveBundle } from "@/lib/live-bundle";

/**
 * 整個前台共用一份資料種子：建置當下（或 Supabase 尚未設定時的本機示範資料）先讓
 * 畫面不開天窗；進到瀏覽器後 <LiveDataProvider> 會立刻向 Supabase 要一次最新資料
 * 整批換掉（見 lib/live-data-context.tsx），讓後台發布的內容不需要重新部署就能
 * 顯示在正式網站上。
 */
export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [works, categories, contentTypes, clients, workTags, workOutcomes, settings, profile, courses] =
    await Promise.all([
      getAllWorks(),
      getCategories(),
      getContentTypes(),
      getClients(),
      getAllWorkTags(),
      getAllWorkOutcomes(),
      getSiteSettings(),
      getAboutProfile(),
      getCourses(),
    ]);

  const seed: LiveBundle = {
    works: works.works,
    categories: categories.categories,
    contentTypes: contentTypes.contentTypes,
    clients: clients.clients,
    workTags,
    workOutcomes,
    settings: settings.settings,
    profile: profile.data,
    courses: courses.data,
  };

  return (
    <div className="px-3 py-5 sm:px-6 sm:py-10 lg:px-0">
      <StampFrame>
        <LiveDataProvider seed={seed}>
          <div className="flex min-h-[80vh] flex-col">
            <AnnouncementBar />
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </LiveDataProvider>
      </StampFrame>
    </div>
  );
}

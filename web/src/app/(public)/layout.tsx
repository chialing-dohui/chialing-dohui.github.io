import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { StampFrame } from "@/components/ui/stamp-frame";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="px-3 py-5 sm:px-6 sm:py-10 lg:px-0">
      <StampFrame>
        <div className="flex min-h-[80vh] flex-col">
          <AnnouncementBar />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
      </StampFrame>
    </div>
  );
}

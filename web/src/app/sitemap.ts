import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { createPublicClient } from "@/lib/supabase/public-client";
import { getAllWorks, getClients } from "@/lib/works-data";
import type { ProjectSeries, Work } from "@/types/database";

const STATIC_ROUTES = ["/", "/about", "/contact", "/works", "/works/film_media", "/works/brand_commercial", "/works/personal_life", "/works/public_affairs"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(),
  }));

  if (!isSupabaseConfigured()) {
    const [{ works }, { clients }] = await Promise.all([getAllWorks(), getClients()]);
    const workEntries: MetadataRoute.Sitemap = works.map((w) => ({
      url: `${SITE_URL}/work/${w.id}`,
      lastModified: new Date(w.updated_at),
    }));
    const clientEntries: MetadataRoute.Sitemap = clients.map((c) => ({
      url: `${SITE_URL}/works/client/${encodeURIComponent(c.name)}`,
      lastModified: new Date(),
    }));
    return [...staticEntries, ...workEntries, ...clientEntries];
  }

  const supabase = createPublicClient();
  const [{ data: works }, { data: series }] = await Promise.all([
    supabase.from("works").select("id, updated_at").eq("status", "published"),
    supabase.from("project_series").select("id, updated_at").eq("status", "published"),
  ]);

  const workEntries: MetadataRoute.Sitemap = ((works ?? []) as Pick<Work, "id" | "updated_at">[]).map((w) => ({
    url: `${SITE_URL}/work/${w.id}`,
    lastModified: new Date(w.updated_at),
  }));

  const seriesEntries: MetadataRoute.Sitemap = ((series ?? []) as Pick<ProjectSeries, "id" | "updated_at">[]).map(
    (s) => ({
      url: `${SITE_URL}/special-projects/${s.id}`,
      lastModified: new Date(s.updated_at),
    })
  );

  return [...staticEntries, ...workEntries, ...seriesEntries];
}

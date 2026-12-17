import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { createPublicClient } from "@/lib/supabase/public-client";
import { getAllWorks, getClients, getContentTypes } from "@/lib/works-data";
import type { ProjectSeries, Work } from "@/types/database";

const STATIC_ROUTES = ["/", "/about", "/contact", "/works", "/works/film_media", "/works/brand_commercial", "/works/personal_life", "/works/public_affairs"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(),
  }));

  const { contentTypes } = await getContentTypes();
  const contentTypeEntries: MetadataRoute.Sitemap = contentTypes.map((c) => ({
    url: `${SITE_URL}/works/content/${c.key}`,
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
    return [...staticEntries, ...contentTypeEntries, ...workEntries, ...clientEntries];
  }

  const supabase = createPublicClient();
  const [{ data: works }, { data: series }, { data: clients }] = await Promise.all([
    supabase.from("works").select("id, updated_at").eq("status", "published"),
    supabase.from("project_series").select("id, updated_at").eq("status", "published"),
    supabase.from("clients").select("name"),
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

  const clientEntries: MetadataRoute.Sitemap = ((clients ?? []) as { name: string }[]).map((c) => ({
    url: `${SITE_URL}/works/client/${encodeURIComponent(c.name)}`,
    lastModified: new Date(),
  }));

  return [...staticEntries, ...contentTypeEntries, ...workEntries, ...seriesEntries, ...clientEntries];
}

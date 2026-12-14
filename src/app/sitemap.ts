import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/profile";

const SITE_URL = "https://workbridge-theta-one.vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    "",
    "/studio",
    "/projects",
    "/projects/similar",
    "/partners",
    "/builder-benefits",
    "/pricing",
    "/help",
    "/reviews",
    "/support",
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency: (path === "" || path === "/projects" ? "daily" : "weekly") as "daily" | "weekly",
    priority: path === "" ? 1.0 : path === "/studio" || path === "/projects" ? 0.9 : 0.7,
  }));

  if (!isSupabaseConfigured()) return staticRoutes;

  try {
    const supabase = await createClient();
    const { data: projects } = await supabase
      .from("projects")
      .select("id, updated_at, created_at")
      .in("status", ["recruiting", "scheduled", "in_progress", "completed"])
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .limit(100);

    const projectRoutes = (projects ?? []).map((p) => ({
      url: `${SITE_URL}/projects/${p.id}`,
      lastModified: new Date(p.updated_at ?? p.created_at),
      changeFrequency: "daily" as const,
      priority: 0.8,
    }));

    return [...staticRoutes, ...projectRoutes];
  } catch {
    return staticRoutes;
  }
}

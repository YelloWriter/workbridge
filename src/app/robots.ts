import type { MetadataRoute } from "next";

const SITE_URL = "https://bildup.site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/projects", "/partners", "/studio", "/pricing", "/builder-benefits", "/help", "/reviews", "/support"],
        disallow: ["/admin", "/api", "/me", "/contracts", "/payments", "/onboarding", "/login", "/signup"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}

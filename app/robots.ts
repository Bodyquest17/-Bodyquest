import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    // Let crawlers see noindex on UI routes; this file is not access control.
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: "https://body-quest.de/sitemap.xml",
  };
}

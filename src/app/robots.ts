import type { MetadataRoute } from "next";
import { getSiteUrl } from "../../lib/seo";

// The log-in pages are not listed: they carry noindex, and a crawler can only
// obey that if it is allowed to open them.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/dashboard",
        "/create",
        "/settings",
        "/invoice/",
        "/api/",
      ],
    },
    sitemap: `${getSiteUrl()}/sitemap.xml`,
  };
}
import type { MetadataRoute } from "next";
import { buildCanonical, PUBLIC_PAGES } from "../../lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return Object.entries(PUBLIC_PAGES).map(([path, { updated }]) => ({
    url: buildCanonical(path),
    lastModified: updated,
  }));
}

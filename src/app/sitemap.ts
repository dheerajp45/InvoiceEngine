import type { MetadataRoute } from "next";
import { getSiteUrl } from "../../lib/seo";

const PUBLIC_ROUTES = [
  { path: "", changeFrequency: "weekly" as const, priority: 1 },
  {
    path: "/free-invoice-generator",
    changeFrequency: "weekly" as const,
    priority: 0.9,
  },
  {
    path: "/pdf-invoice-generator",
    changeFrequency: "weekly" as const,
    priority: 0.9,
  },
  {
    path: "/how-to-create-an-invoice",
    changeFrequency: "monthly" as const,
    priority: 0.8,
  },
  {
    path: "/invoice-generator-for-freelancers",
    changeFrequency: "weekly" as const,
    priority: 0.9,
  },
  {
    path: "/invoice-vs-receipt",
    changeFrequency: "monthly" as const,
    priority: 0.8,
  },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  const lastModified = new Date();

  return PUBLIC_ROUTES.map(({ path, changeFrequency, priority }) => ({
    url: `${base}${path}`,
    lastModified,
    changeFrequency,
    priority,
  }));
}

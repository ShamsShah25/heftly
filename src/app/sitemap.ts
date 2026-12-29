import type { MetadataRoute } from "next";
import { GUIDES } from "@/lib/guides";
import { SITE } from "@/lib/site";
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/app", "/app/add", "/tools", "/tools/final-grade-calculator", "/tools/attendance-calculator", "/guides", "/about", "/contact", "/privacy", "/terms"];
  return [...pages.map((p) => ({ url: `${SITE.url}${p}` })), ...GUIDES.map((g) => ({ url: `${SITE.url}/guides/${g.slug}`, lastModified: g.updated }))];
}

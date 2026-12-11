import type { MetadataRoute } from "next";
import { caseStudies } from "@/data/case-studies";
import { notes } from "@/data/notes";
import { siteUrl } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: siteUrl, changeFrequency: "monthly", priority: 1 },
    { url: `${siteUrl}/notes`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteUrl}/links`, changeFrequency: "monthly", priority: 0.7 },
  ];

  const caseFiles: MetadataRoute.Sitemap = caseStudies.map((study) => ({
    url: `${siteUrl}/work/${study.slug}`,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const noteFiles: MetadataRoute.Sitemap = notes.map((note) => ({
    url: `${siteUrl}/notes/${note.slug}`,
    lastModified: note.date,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...staticRoutes, ...caseFiles, ...noteFiles];
}

import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

const PUBLIC_PAGES = [
  { path: "", changeFrequency: "weekly", priority: 1 },
  { path: "/about", changeFrequency: "monthly", priority: 0.6 },
  { path: "/choose-us", changeFrequency: "monthly", priority: 0.6 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.5 },
  { path: "/data-extract", changeFrequency: "weekly", priority: 0.9 },
  { path: "/disclaimer", changeFrequency: "yearly", priority: 0.3 },
  { path: "/image-bg-removal", changeFrequency: "weekly", priority: 0.9 },
  { path: "/image-compress", changeFrequency: "weekly", priority: 0.9 },
  { path: "/image-convert", changeFrequency: "weekly", priority: 0.9 },
  { path: "/json-csv", changeFrequency: "weekly", priority: 0.8 },
  { path: "/json-formatter", changeFrequency: "weekly", priority: 0.8 },
  { path: "/json-minifier", changeFrequency: "weekly", priority: 0.8 },
  { path: "/json-validator", changeFrequency: "weekly", priority: 0.8 },
  { path: "/markdown-html", changeFrequency: "weekly", priority: 0.8 },
  { path: "/ocr-extractor", changeFrequency: "weekly", priority: 0.9 },
  { path: "/pdf-compressor", changeFrequency: "weekly", priority: 0.9 },
  { path: "/pdf-to-word", changeFrequency: "weekly", priority: 0.9 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/qr-code", changeFrequency: "weekly", priority: 0.9 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.3 },
  { path: "/zip-tool", changeFrequency: "weekly", priority: 0.8 },
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PAGES.map(({ path, changeFrequency, priority }) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency,
    priority,
  }));
}

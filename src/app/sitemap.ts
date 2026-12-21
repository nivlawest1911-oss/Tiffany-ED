import type { MetadataRoute } from "next";
const baseUrl = "https://edintelai.vercel.app";
const publicPaths = ["", "/pricing", "/contact", "/request-demo", "/help", "/privacy", "/terms", "/security", "/accessibility"] as const;
export default function sitemap(): MetadataRoute.Sitemap {
  return publicPaths.map((path) => ({ url: `${baseUrl}${path}`, changeFrequency: path === "" ? "weekly" : "monthly", priority: path === "" ? 1 : 0.7 }));
}

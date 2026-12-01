import type { MetadataRoute } from "next";
import { API_BASE } from "@/lib/api-client";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://akupunkturcirebon.example";
  const sampleSlugs = ["mengenal-akupunktur", "persiapan-sesi-akupunktur", "keamanan-akupunktur-jarum"];
  let articleItems: Array<{ slug: string; createdAt: string | Date }> =
    sampleSlugs.map((slug) => ({ slug, createdAt: new Date().toISOString() }));
  try {
    const response = await fetch(`${API_BASE}/articles`, { cache: "no-store" });
    if (response.ok) {
      const items: Array<{ slug: string; createdAt: string }> = await response.json();
      if (items.length) articleItems = items;
    }
  } catch {
    articleItems = sampleSlugs.map((slug) => ({ slug, createdAt: new Date().toISOString() }));
  }
  return [
    { url: siteUrl, lastModified: new Date(), changeFrequency: "monthly", priority: 1 },
    { url: `${siteUrl}/artikel`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
    ...articleItems.map((article) => ({
      url: `${siteUrl}/artikel/${article.slug}`,
      lastModified: new Date(article.createdAt),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}

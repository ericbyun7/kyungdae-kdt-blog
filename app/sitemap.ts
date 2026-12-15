import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/blog";
import { listVisiblePosts } from "@/lib/server";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await listVisiblePosts(); // visible only: scheduled hidden before time
  return [
    { url: siteUrl(), changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl()}/about`, changeFrequency: "monthly", priority: 0.5 },
    ...posts.map((p) => ({
      url: `${siteUrl()}/posts/${p.slug}`,
      lastModified: p.updated_at || p.publish_at || undefined,
      changeFrequency: "monthly" as const, priority: 0.8,
    })),
  ];
}

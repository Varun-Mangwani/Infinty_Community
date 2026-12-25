import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/projects`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/community`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/community/members`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    },
  ];

  try {
    const [projects, channels, users] = await Promise.all([
      db.project.findMany({
        where: { visibility: "public", lifecycleStatus: { not: "done" } },
        select: { slug: true, updatedAt: true },
        take: 500,
      }),
      db.communityChannel.findMany({
        where: { isPrivate: false },
        select: { slug: true },
        take: 100,
      }),
      db.user.findMany({
        select: { username: true, updatedAt: true },
        take: 500,
      }),
    ]);

    const projectUrls: MetadataRoute.Sitemap = projects.map((p) => ({
      url: `${SITE_URL}/projects/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

    const channelUrls: MetadataRoute.Sitemap = channels.map((c) => ({
      url: `${SITE_URL}/community/${c.slug}`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.7,
    }));

    const profileUrls: MetadataRoute.Sitemap = users.map((u) => ({
      url: `${SITE_URL}/profile/${u.username}`,
      lastModified: u.updatedAt,
      changeFrequency: "monthly",
      priority: 0.5,
    }));

    return [...staticRoutes, ...projectUrls, ...channelUrls, ...profileUrls];
  } catch {
    return staticRoutes;
  }
}

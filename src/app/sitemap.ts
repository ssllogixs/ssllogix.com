import type { MetadataRoute } from "next";
import { db } from "@/server/db";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const now = new Date();

  const staticRoutes = [
    "",
    "/what-we-do",
    "/services",
    "/pricing",
    "/fyp-assistance",
    "/free-audit",
    "/about",
    "/faq",
    "/support",
    "/contact",
    "/privacy",
    "/terms",
    "/cookies",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.8,
  }));

  try {
    const [services, cases, posts, careers] = await Promise.all([
      db.service.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
      db.caseStudy.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
      db.blogPost.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
      db.career.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, createdAt: true } }),
    ]);

    const dynamicRoutes: MetadataRoute.Sitemap = [
      ...services.map((s) => ({
        url: `${baseUrl}/services/${s.slug}`,
        lastModified: s.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.9,
      })),
      ...(cases.length
        ? [
            { url: `${baseUrl}/portfolio`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.7 },
            ...cases.map((c) => ({
              url: `${baseUrl}/portfolio/${c.slug}`,
              lastModified: c.updatedAt,
              changeFrequency: "monthly" as const,
              priority: 0.7,
            })),
          ]
        : []),
      ...(posts.length
        ? [
            { url: `${baseUrl}/blog`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.7 },
            ...posts.map((p) => ({
              url: `${baseUrl}/blog/${p.slug}`,
              lastModified: p.updatedAt,
              changeFrequency: "monthly" as const,
              priority: 0.7,
            })),
          ]
        : []),
      ...(careers.length
        ? [
            { url: `${baseUrl}/careers`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.6 },
            ...careers.map((c) => ({
              url: `${baseUrl}/careers/${c.slug}`,
              lastModified: c.createdAt,
              changeFrequency: "weekly" as const,
              priority: 0.6,
            })),
          ]
        : []),
    ];

    return [...staticRoutes, ...dynamicRoutes];
  } catch {
    return staticRoutes;
  }
}

import type { MetadataRoute } from "next";
import { products } from "@/data/mock";
import { siteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl.replace(/\/$/, "");
  const now = new Date("2026-03-01");
  const staticRoutes = ["/", "/marketplace", "/sell", "/exchange", "/cart", "/login", "/register"] as const;
  return [
    ...staticRoutes.map((route) => ({
      url: `${base}${route === "/" ? "" : route}`,
      lastModified: now,
      changeFrequency: (route === "/" ? "daily" : "weekly") as "daily" | "weekly",
      priority: route === "/" ? 1 : 0.7,
    })),
    ...products.map((p) => ({
      url: `${base}/products/${p.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...products.map((p) => ({
      url: `${base}/exchange/${p.id}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
  ];
}

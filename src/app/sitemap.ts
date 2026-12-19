import type { MetadataRoute } from "next";

const SITE_URL = "https://nitincode.vercel.app";

// The portfolio is a single page; add new public routes here as they ship.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${SITE_URL}/`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1
    }
  ];
}

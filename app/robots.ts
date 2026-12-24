import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/korpa", "/naplata", "/potvrda", "/profil", "/moi-naracki", "/reset-lozinka"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

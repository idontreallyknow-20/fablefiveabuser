import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Private routes are kept out of search with noindex, not Disallow: a crawler
// has to be able to fetch a page to see its noindex.
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

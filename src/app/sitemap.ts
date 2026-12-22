import type { MetadataRoute } from "next";
import { PREVIEW_PATH, PUBLIC_ROUTES, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [PREVIEW_PATH, ...PUBLIC_ROUTES.filter((path) => path !== "/preview")].map((path) => ({
    url: `${SITE_URL}${path}`,
  }));
}

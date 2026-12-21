import type { Metadata } from "next";

/**
 * Public origin used for canonical URLs, social cards, robots and sitemap.
 * Same variable the OAuth redirects use, so one override moves everything.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_APP_URL || "https://aesthetic-inky-seven.vercel.app"
).replace(/\/+$/, "");

export const AUTHOR = {
  id: "https://josephleung-site.vercel.app/#joseph",
  name: "Joseph Leung",
  url: "https://josephleung-site.vercel.app",
};

/** Pages a logged-out visitor can open and that belong in search results. */
export const PUBLIC_ROUTES = ["/preview", "/login"] as const;

export const OG_IMAGE = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: "Orbit's preview page: a large clock, the weather and three example priorities over a rainy city at night",
};

/**
 * Metadata for an indexable page. The root layout is noindex by default, so a
 * new route stays private until it opts in here.
 */
export function publicMetadata(page: {
  path: (typeof PUBLIC_ROUTES)[number];
  title: string;
  description: string;
}): Metadata {
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: page.path },
    robots: { index: true, follow: true },
    openGraph: {
      type: "website",
      siteName: "Orbit",
      locale: "en_CA",
      url: page.path,
      title: page.title,
      description: page.description,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: page.title,
      description: page.description,
      images: [{ url: OG_IMAGE.url, alt: OG_IMAGE.alt }],
    },
  };
}

import { AUTHOR, OG_IMAGE, PREVIEW_PATH, publicMetadata, SITE_URL } from "@/lib/site";

const description =
  "Look around Orbit, a personal dashboard with a big clock, live weather and three daily priorities, set over animated scenes. Try the themes without an account.";

export const metadata = publicMetadata({
  path: PREVIEW_PATH,
  title: "Orbit: a quiet personal dashboard for the day",
  description,
});

const PAGE_URL = `${SITE_URL}${PREVIEW_PATH}`;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "@id": `${PAGE_URL}#app`,
  name: "Orbit",
  url: PAGE_URL,
  description,
  image: `${SITE_URL}${OG_IMAGE.url}`,
  applicationCategory: "ProductivityApplication",
  operatingSystem: "Any",
  browserRequirements: "Requires JavaScript",
  inLanguage: "en-CA",
  creator: { "@type": "Person", "@id": AUTHOR.id, name: AUTHOR.name, url: AUTHOR.url },
};

export default function PreviewLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      {children}
    </>
  );
}

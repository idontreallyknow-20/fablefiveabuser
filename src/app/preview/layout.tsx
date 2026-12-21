import { AUTHOR, OG_IMAGE, publicMetadata, SITE_URL } from "@/lib/site";

const description =
  "Look around Orbit, a personal dashboard with a big clock, live weather and three daily priorities, set over animated scenes. Try the themes without an account.";

export const metadata = publicMetadata({
  path: "/preview",
  title: "Orbit: a quiet personal dashboard for the day",
  description,
});

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "@id": `${SITE_URL}/preview#app`,
  name: "Orbit",
  url: `${SITE_URL}/preview`,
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

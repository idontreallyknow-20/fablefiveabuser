import type { Metadata, Viewport } from "next";
import { Fraunces, Hanken_Grotesk, JetBrains_Mono } from "next/font/google";
import { DEFAULT_THEME, THEME_LIST } from "@/lib/themes/registry";
import { Providers } from "@/components/providers";
import { asset } from "@/lib/host";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  axes: ["opsz", "SOFT", "WONK"],
});

const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-hanken",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Orbit",
  description: "A quiet place for the day",
  // private by default; public pages opt in through publicMetadata()
  robots: { index: false, follow: false },
  manifest: asset("/manifest.webmanifest"),
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Orbit",
  },
  icons: {
    icon: [{ url: asset("/icons/icon-192.png"), sizes: "192x192", type: "image/png" }],
    apple: [{ url: asset("/icons/icon-192.png") }],
  },
};

export const viewport: Viewport = {
  themeColor: "#070b13",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// The saved theme, applied before the first paint. Done in the browser so that
// every page can be a plain file.
const applyTheme = `try{var t=(document.cookie.match(/(?:^|; )orbit-theme=([^;]*)/)||[])[1];if(${JSON.stringify(
  THEME_LIST.map((t) => t.id),
)}.indexOf(t)>-1)document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-theme={DEFAULT_THEME}
      className={`${fraunces.variable} ${hanken.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <body className="grain antialiased">
        <script dangerouslySetInnerHTML={{ __html: applyTheme }} />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

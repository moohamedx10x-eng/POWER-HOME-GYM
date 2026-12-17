import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Alexandria, IBM_Plex_Sans_Arabic, Plus_Jakarta_Sans } from "next/font/google";
import { getSettings } from "@/lib/data";
import { DEFAULT_SETTINGS } from "@/lib/settings";
import "./globals.css";

const alexandria = Alexandria({
  subsets: ["arabic", "latin"],
  variable: "--font-alexandria",
  display: "swap",
});

const plex = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-plex",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0E0E0E",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  let seo = DEFAULT_SETTINGS.seo;
  let branding = DEFAULT_SETTINGS.branding;
  let name = DEFAULT_SETTINGS.club.nameEn;
  try {
    const s = await getSettings();
    seo = s.seo;
    branding = s.branding;
    name = s.club.nameEn;
  } catch {
    // database unavailable at build/render time: fall back to defaults
  }
  const base = process.env.NEXT_PUBLIC_SITE_URL;
  const icon = branding.faviconUrl || branding.logoUrl;
  return {
    ...(base ? { metadataBase: new URL(base) } : {}),
    title: seo.title,
    description: seo.description,
    applicationName: name,
    ...(icon ? { icons: { icon } } : {}),
    openGraph: {
      title: seo.title,
      description: seo.description,
      siteName: name,
      locale: "ar_YE",
      type: "website",
      ...(seo.ogImageUrl ? { images: [{ url: seo.ogImageUrl }] } : {}),
    },
    twitter: { card: "summary_large_image", title: seo.title, description: seo.description },
  };
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${alexandria.variable} ${plex.variable} ${jakarta.variable}`}>
      <body>{children}</body>
    </html>
  );
}

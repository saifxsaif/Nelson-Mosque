import type { Metadata } from "next";
import { Manrope, Playfair_Display, Red_Hat_Mono } from "next/font/google";
import { SITE } from "@/lib/site";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const redHatMono = Red_Hat_Mono({
  variable: "--font-red-hat-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  // Resolves relative canonical and Open Graph URLs to the canonical origin.
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: `${SITE.brandName} | ${SITE.formalName}`,
    template: `%s | ${SITE.brandName}`,
  },
  description: SITE.description,
  applicationName: SITE.brandName,
  openGraph: {
    siteName: SITE.brandName,
    locale: "en_NZ",
    type: "website",
    title: {
      default: `${SITE.brandName} | ${SITE.formalName}`,
      template: `%s | ${SITE.brandName}`,
    },
    description: SITE.description,
  },
  twitter: {
    card: "summary",
    title: {
      default: `${SITE.brandName} | ${SITE.formalName}`,
      template: `%s | ${SITE.brandName}`,
    },
    description: SITE.description,
  },
};

/**
 * Root shell only: fonts, language and body. The public header and footer
 * live in the (site) group, so /admin (Sanity Studio) renders without them.
 */
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${manrope.variable} ${redHatMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-surface font-sans text-on-surface">
        {children}
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "@fontsource-variable/gabarito/wght.css";
import "@fontsource-variable/atkinson-hyperlegible-next/wght.css";
import "./globals.css";
import { Header } from "@/components/Shell";
import { SITE } from "@/lib/site";
import { en } from "@/messages/en";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name}: ${SITE.tagline.toLowerCase()}`, template: `%s | ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  openGraph: { type: "website", siteName: SITE.name, title: `${SITE.name}: ${SITE.tagline.toLowerCase()}`, description: SITE.description },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: [{ media: "(prefers-color-scheme: light)", color: "#ffffff" }, { media: "(prefers-color-scheme: dark)", color: "#182b45" }] };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:m-2 focus:bg-card focus:p-3">{en.nav.skip}</a>
        <Header />
        <main id="main" className="flex-1">{children}</main>
        <footer className="mt-20 border-t border-line bg-card py-8">
          <div className="wrap flex flex-wrap justify-between gap-x-10 gap-y-4 text-soft">
            <p>Heftly is free for every student. Made by <a className="link" href={SITE.makerUrl}>{SITE.maker}</a>.</p>
            <nav aria-label="Footer" className="flex flex-wrap gap-x-5">
              {[["/about", "About"], ["/contact", "Contact"], ["/privacy", "Privacy"], ["/terms", "Terms"]].map(([h, t]) => <Link key={h} href={h} className="flex min-h-8 items-center hover:underline">{t}</Link>)}
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}

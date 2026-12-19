import type { Metadata, Viewport } from "next";
import "@fontsource/cinzel/600.css";
import "@fontsource/cinzel/700.css";
import "@fontsource/figtree/400.css";
import "@fontsource/figtree/600.css";
import "@fontsource/figtree/700.css";
import "@fontsource/eb-garamond/latin-400.css";
import "@fontsource/eb-garamond/latin-500.css";
import "@fontsource/eb-garamond/latin-400-italic.css";
import "./stpageflip.css";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Wallpaper from "@/components/Wallpaper";
import AppSetup from "@/components/AppSetup";
import { base, site } from "@/data/site";

export const metadata: Metadata = {
  title: { default: site.name, template: `%s | ${site.name}` },
  description: `${site.verse} (${site.verseRef}). Sermons, live services, events and prayer.`,
  icons: { icon: `${base}/logo.jpg`, apple: `${base}/apple-touch-icon.png` },
  manifest: `${base}/manifest.webmanifest`,
  appleWebApp: { capable: true, title: "Spirit Liberation", statusBarStyle: "black-translucent" },
};
export const viewport: Viewport = { themeColor: "#0d1442", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="bg" aria-hidden="true" />
        <Wallpaper />
        <Header />
        <main>{children}</main>
        <Footer />
        <AppSetup />
      </body>
    </html>
  );
}

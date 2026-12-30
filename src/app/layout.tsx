import type { Metadata } from "next";
import localFont from "next/font/local";
import { introScript } from "@/components/danfe/Intro.script";
import { photosOf } from "@/lib/hotel";
import { siteUrl } from "@/lib/seo";

const display = localFont({ src: "../../node_modules/@fontsource/rozha-one/files/rozha-one-latin-400-normal.woff2", weight: "400", variable: "--display", adjustFontFallback: "Times New Roman" });
const sans = localFont({
  src: [
    { path: "../../node_modules/@fontsource/mukta/files/mukta-latin-400-normal.woff2", weight: "400" },
    { path: "../../node_modules/@fontsource/mukta/files/mukta-latin-500-normal.woff2", weight: "500" },
    { path: "../../node_modules/@fontsource/mukta/files/mukta-latin-600-normal.woff2", weight: "600" },
  ],
  variable: "--sans",
});

export async function generateMetadata(): Promise<Metadata> {
  const icon = (await photosOf("brand:favicon")).at(-1);
  return { metadataBase: new URL(siteUrl()), title: "Hotel Danfe", icons: { icon: `/site-icon?v=${icon?.id ?? 0}`, apple: `/site-icon?v=${icon?.id ?? 0}` } };
}
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: introScript }} /></head>
      <body>{children}</body>
    </html>
  );
}

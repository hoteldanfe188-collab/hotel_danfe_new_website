import type { Metadata } from "next";
import "@fontsource/rozha-one/400.css";
import "@fontsource/mukta/400.css";
import "@fontsource/mukta/600.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  title: { default: "Hotel Danfe", template: "%s | Hotel Danfe" },
  icons: "/icon.svg",
  description: "Rooms, booking requests and contact details for Hotel Danfe.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}

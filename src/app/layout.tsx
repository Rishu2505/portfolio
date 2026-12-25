import type { Metadata, Viewport } from "next";
import { Geologica } from "next/font/google";
import type { ReactNode } from "react";
import { profile } from "@/content/profile";
import "./globals.css";

const geologica = Geologica({ subsets: ["latin"] });

const title = `${profile.name}, ${profile.role.toLowerCase()}`;

export const metadata: Metadata = {
  metadataBase: new URL(profile.url),
  title,
  description: profile.description,
  alternates: { canonical: "/" },
  openGraph: { title, description: profile.description, url: "/", siteName: profile.name, type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image", title, description: profile.description },
};

export const viewport: Viewport = { themeColor: "#dbe3e6" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={geologica.className} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}

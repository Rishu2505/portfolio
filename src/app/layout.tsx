import type { Metadata, Viewport } from "next";
import { Baloo_2, Shrikhand, Yatra_One } from "next/font/google";
import type { ReactNode } from "react";
import { profile } from "@/content/profile";
import "./globals.css";

const display = Shrikhand({ weight: "400", subsets: ["latin"], variable: "--font-display" });
const text = Baloo_2({ subsets: ["latin"], variable: "--font-text" });
const hindi = Yatra_One({ weight: "400", subsets: ["devanagari"], variable: "--font-hindi", preload: false });

const title = `${profile.name}, ${profile.role.toLowerCase()}`;

export const metadata: Metadata = {
  metadataBase: new URL(profile.url),
  title,
  description: profile.description,
  alternates: { canonical: "/" },
  openGraph: { title, description: profile.description, url: "/", siteName: profile.name, type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image", title, description: profile.description },
};

export const viewport: Viewport = { themeColor: "#17120f" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable} ${hindi.variable}`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}

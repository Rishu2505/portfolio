import type { Metadata, Viewport } from "next";
import { Albert_Sans, Marcellus } from "next/font/google";
import type { ReactNode } from "react";
import { profile } from "@/content/profile";
import "./globals.css";

const display = Marcellus({ weight: "400", subsets: ["latin"], variable: "--font-display" });
const text = Albert_Sans({ subsets: ["latin"], variable: "--font-text" });

const title = `${profile.name}, ${profile.role.toLowerCase()}`;

export const metadata: Metadata = {
  metadataBase: new URL(profile.url),
  title,
  description: profile.description,
  alternates: { canonical: "/" },
  openGraph: { title, description: profile.description, url: "/", siteName: profile.name, type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image", title, description: profile.description },
};

export const viewport: Viewport = { themeColor: "#8fa9b8" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}

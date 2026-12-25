import type { Metadata, Viewport } from "next";
import { Anek_Latin } from "next/font/google";
import type { ReactNode } from "react";
import { profile } from "@/content/profile";
import "./globals.css";

const anek = Anek_Latin({ subsets: ["latin"], axes: ["wdth"], display: "swap" });

const title = `${profile.name}, ${profile.role.toLowerCase()}`;

export const metadata: Metadata = {
  metadataBase: new URL(profile.url),
  title,
  description: profile.description,
  alternates: { canonical: "/" },
  openGraph: { title, description: profile.description, url: "/", siteName: profile.name, type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image", title, description: profile.description },
};

export const viewport: Viewport = { themeColor: "#16385a" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className={anek.className}>{children}</body>
    </html>
  );
}

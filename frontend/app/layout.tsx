import type { Metadata, Viewport } from "next";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/600.css";
import "@fontsource/noto-sans-bengali/400.css";
import "@fontsource/noto-sans-bengali/600.css";
import "./globals.css";
import { AppProviders } from "@/components/providers/AppProviders";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://nexusguard.luzayer.xyz"
).replace(/\/+$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "NexusGuard — Financial Crime Intelligence for Banks & MFS",
    template: "%s | NexusGuard",
  },
  description:
    "ML assesses. Graphs connect. AI investigates. Humans decide. Real-time risk scoring, multi-hop network forensics, and maker-checker AML dossiers built for banking and Mobile Financial Services in Bangladesh.",
  keywords: [
    "NexusGuard",
    "Financial Crime Intelligence",
    "AML Compliance Bangladesh",
    "BFIU",
    "FATF",
    "Mobile Financial Services",
    "Graph Forensics",
    "Account Takeover",
  ],
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "NexusGuard",
    title: "NexusGuard — Financial Crime Intelligence for Banks & MFS",
    description:
      "ML assesses. Graphs connect. AI investigates. Humans decide.",
    images: [
      {
        url: `${SITE_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "NexusGuard Financial Crime Intelligence Dossier",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "NexusGuard — Financial Crime Intelligence for Banks & MFS",
    description:
      "ML assesses. Graphs connect. AI investigates. Humans decide.",
    images: [`${SITE_URL}/og-image.png`],
  },
  icons: {
    icon: [
      { url: "/logo.png", type: "image/png" },
      { url: "/icon.png", type: "image/png", sizes: "128x128" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    shortcut: "/logo.png",
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0D0D0F" },
    { media: "(prefers-color-scheme: light)", color: "#F3F0EA" },
  ],
  colorScheme: "dark light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[var(--background)] text-[var(--foreground)] antialiased min-h-screen flex flex-col relative">
        <AppProviders>
          <div className="relative z-10 flex-1 flex flex-col">{children}</div>
        </AppProviders>
      </body>
    </html>
  );
}

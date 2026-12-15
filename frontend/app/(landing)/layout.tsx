import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://nexusguard.luzayer.xyz"
).replace(/\/+$/, "");

export const metadata: Metadata = {
  title: {
    default: "NexusGuard — Financial Crime Intelligence for Banks & MFS",
    template: "%s | NexusGuard",
  },
  description:
    "ML assesses. Graphs connect. AI investigates. Humans decide. Real-time fraud scoring, graph forensics, and maker-checker AML dossiers built for banking and Mobile Financial Services in Bangladesh.",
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
};

export default function LandingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] antialiased flex flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

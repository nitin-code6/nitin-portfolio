import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display" });
const body = Inter({ subsets: ["latin"], variable: "--font-body" });

export const viewport: Viewport = {
  themeColor: "#151619",
  width: "device-width",
  initialScale: 1
};

export const metadata: Metadata = {
  metadataBase: new URL("https://nitincode.vercel.app"),
  title: "Nitin Kumar | Backend & AI Systems Engineer",
  description: "Portfolio of Nitin Kumar, an engineering student at NIT Calicut building distributed backends and AI pipelines, from a queue-backed code judge to RAG that checks its own citations.",
  keywords: [
    "Nitin Kumar",
    "Backend Engineer",
    "System Design",
    "Node.js",
    "MERN Stack",
    "Express.js",
    "Distributed Systems",
    "NIT Calicut",
    "Kafka",
    "RAG",
    "LangGraph",
    "Redis",
    "MongoDB",
    "CodeArena",
    "FastAPI",
    "React",
    "C++"
  ],
  authors: [{ name: "Nitin Kumar", url: "https://github.com/nitin-code6" }],
  creator: "Nitin Kumar",
  openGraph: {
    title: "Nitin Kumar | Backend & System Design Engineer",
    description: "Backend and AI engineer at NIT Calicut. I cut CodeArena's submission latency from 4,748 ms to 176 ms, and build systems I can measure.",
    url: "https://nitincode.vercel.app",
    siteName: "Nitin Kumar Portfolio",
    locale: "en_US",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "Nitin Kumar | Backend & AI Systems Engineer",
    description: "Backend and AI engineer at NIT Calicut. I cut CodeArena's submission latency from 4,748 ms to 176 ms, and build systems I can measure.",
    creator: "@Nitin_5432"
  },
  robots: {
    index: true,
    follow: true
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} data-scroll-behavior="smooth">
      <body>
        {children}
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import { Archivo, Atkinson_Hyperlegible_Next } from "next/font/google";
import "./globals.css";

// Condensed Archivo for headings; Atkinson Hyperlegible, drawn for legibility, for everything you read
const heading = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-display" });
const body = Atkinson_Hyperlegible_Next({ subsets: ["latin"], variable: "--font-body" });

// Runs before the first paint, so a visitor's earlier choices never flash in late
const applyTheme = `try{const d=document.documentElement.dataset;if(localStorage.theme==="dark")d.theme="dark";if(localStorage.reader==="engineers")d.reader="engineers"}catch{}`;

export const viewport: Viewport = {
  themeColor: "#34508f",
  width: "device-width",
  initialScale: 1
};

const SITE_URL = "https://nitincode.vercel.app";
const TITLE = "Nitin Kumar | Backend & AI Engineer";
const DESCRIPTION =
  "Nitin Kumar (nitin-code6) is a backend and AI engineer at NIT Calicut working on backend engineering, distributed systems, the MERN stack, C++ and DSA, and applied AI with RAG, LangGraph and MCP.";
const SHARE_DESCRIPTION =
  "Backend and AI engineer at NIT Calicut. I cut CodeArena's submission latency from 4,748 ms to 176 ms, and build systems I can measure.";

// Google Search Console: choose the "HTML tag" method and paste only the
// content="..." value here, e.g. "abc123XYZ". Left empty, no tag is emitted.
const GOOGLE_SITE_VERIFICATION = "";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "Nitin Kumar",
    "nitin-code6",
    "NIT Calicut",
    "Backend Engineer",
    "AI Engineer",
    "Software Engineer",
    "Full Stack Developer",
    "CodeArena",
    "Next.js"
  ],
  authors: [{ name: "Nitin Kumar", url: "https://github.com/nitin-code6" }],
  creator: "Nitin Kumar",
  alternates: {
    canonical: "/"
  },
  openGraph: {
    title: TITLE,
    description: SHARE_DESCRIPTION,
    url: "/",
    siteName: "Nitin Kumar Portfolio",
    locale: "en_US",
    type: "profile",
    firstName: "Nitin",
    lastName: "Kumar",
    username: "nitin-code6"
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: SHARE_DESCRIPTION,
    creator: "@Nitin_5432"
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1
    }
  },
  verification: GOOGLE_SITE_VERIFICATION ? { google: GOOGLE_SITE_VERIFICATION } : undefined
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Nitin Kumar",
  alternateName: "nitin-code6",
  url: SITE_URL,
  image: `${SITE_URL}/profile.jpg`,
  jobTitle: "Backend & AI Engineer",
  description: DESCRIPTION,
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "National Institute of Technology Calicut",
    sameAs: "https://www.nitc.ac.in"
  },
  knowsAbout: [
    "Backend Engineering",
    "Distributed Systems",
    "MERN Stack",
    "C++",
    "Data Structures and Algorithms",
    "Retrieval-Augmented Generation",
    "LangGraph",
    "Model Context Protocol"
  ],
  sameAs: ["https://github.com/nitin-code6", "https://in.linkedin.com/in/nitbit07"]
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${heading.variable} ${body.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: applyTheme }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c")
          }}
        />
        {children}
      </body>
    </html>
  );
}

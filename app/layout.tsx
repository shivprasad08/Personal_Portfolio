import type { Metadata, Viewport } from "next";
import { Hubot_Sans, Mona_Sans } from "next/font/google";
import "./globals.css";
import Analytics from "@/components/Analytics";
import BottomBar from "@/components/BottomBar";
import InputMode from "@/components/InputMode";
import Navbar from "@/components/Navbar";
import EntranceOnce from "@/components/EntranceOnce";
import Footer from "@/components/Footer";
import Toaster from "@/components/Toaster";
import Tooltips from "@/components/Tooltips";
import { profile } from "@/content/profile";
import { OG_SIZE, SITE_URL } from "@/lib/site";

const monaSans = Mona_Sans({
  subsets: ["latin"],
  variable: "--font-mona-sans",
});

const hubotSans = Hubot_Sans({
  subsets: ["latin"],
  weight: "600",
  variable: "--font-hubot-sans",
});

const TITLE = `${profile.name} | ${profile.headline}`;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  url: SITE_URL,
  image: `${profile.links.github}.png`,
  description: profile.bio,
  jobTitle: profile.experience[0].role,
  worksFor: { "@type": "Organization", name: profile.experience[0].company },
  affiliation: { "@type": "CollegeOrUniversity", name: profile.education.institution },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Pune",
    addressRegion: "Maharashtra",
    addressCountry: "IN",
  },
  email: profile.links.email,
  sameAs: [profile.links.github, profile.links.linkedin, profile.links.kaggle],
};

// Lets the page reach the screen edges, so that the bottom bar can use the safe-area insets.
// The browser's own bar gets the colour of the header (`surface`).
export const viewport: Viewport = { viewportFit: "cover", themeColor: "#161b22" };

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    default: TITLE,
    template: `%s | ${profile.name}`,
  },

  description: profile.bio,

  keywords: [
    profile.name,
    profile.handle,
    "Backend Engineer",
    "AI Engineer",
    "Software Engineer",
    "LLM Applications",
    "Distributed Systems",
    "Pune",
    "Portfolio",
  ],

  authors: [{ name: profile.name, url: SITE_URL }],
  creator: profile.name,
  publisher: profile.name,

  // Open Graph — controls LinkedIn, WhatsApp, Facebook previews
  openGraph: {
    type: "website",
    url: "/",
    siteName: profile.name,
    title: TITLE,
    description: profile.bio,
    images: [
      {
        url: "/og",
        ...OG_SIZE,
        alt: TITLE,
      },
    ],
    locale: "en_IN",
  },

  // Twitter / X card
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: profile.bio,
    site: "@Shivprasad_08",
    creator: "@Shivprasad_08",
    images: ["/og"],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${monaSans.variable} ${hubotSans.variable}`}>
      <body className="antialiased min-h-screen flex flex-col font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            // Escaped as the Next.js JSON-LD guide advises, so no value can close the script tag.
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <a
          href="#main"
          className="sr-only rounded-md border border-border bg-surface-hover px-4 py-2 text-sm text-accent focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-50"
        >
          Skip to content
        </a>
        <InputMode />
        <Navbar />
        <main id="main" tabIndex={-1} className="flex-1">
          {children}
        </main>
        <Footer />
        <BottomBar />
        <Toaster />
        <Tooltips />
        <EntranceOnce />
        <Analytics />
      </body>
    </html>
  );
}

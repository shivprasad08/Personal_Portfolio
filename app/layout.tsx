import type { Metadata } from "next";
import { Mona_Sans } from "next/font/google";
import "./globals.css";
import InputMode from "@/components/InputMode";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { profile } from "@/content/profile";

const monaSans = Mona_Sans({
  subsets: ["latin"],
  variable: "--font-mona-sans",
});

const BASE_URL = "https://shivprasadmahind.vercel.app";

const TITLE = `${profile.name} | ${profile.headline}`;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  url: BASE_URL,
  image: `${profile.links.github}.png`,
  description: profile.bio,
  jobTitle: profile.experience[0].role,
  worksFor: { "@type": "Organization", name: profile.experience[0].company },
  alumniOf: { "@type": "CollegeOrUniversity", name: profile.education.institution },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Pune",
    addressRegion: "Maharashtra",
    addressCountry: "IN",
  },
  email: profile.links.email,
  sameAs: [profile.links.github, profile.links.linkedin, profile.links.kaggle],
};

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),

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

  authors: [{ name: profile.name, url: BASE_URL }],
  creator: profile.name,
  publisher: profile.name,

  // Canonical URL
  alternates: {
    canonical: BASE_URL,
  },

  // Open Graph — controls LinkedIn, WhatsApp, Facebook previews
  openGraph: {
    type: "website",
    url: BASE_URL,
    siteName: profile.name,
    title: TITLE,
    description: profile.bio,
    images: [
      {
        url: "/og",
        width: 1200,
        height: 630,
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

  // Favicon chain
  icons: {
    icon: [
      { url: "/favicon.ico" },
    ],
    shortcut: "/favicon.ico",
  },

  manifest: "/site.webmanifest",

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
    <html lang="en" className={monaSans.variable}>
      <body className="antialiased min-h-screen flex flex-col font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            // Escaped as the Next.js JSON-LD guide advises, so no value can close the script tag.
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <InputMode />
        <Navbar />
        <main className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Mrs_Saint_Delafield } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { Header } from "@/components/header";
import { Map } from "@/components/map";
import { Town } from "@/components/town";
import { site } from "@/data/site";
import "./globals.css";

// Boska is the display voice, Supreme the reading text; the script is only the signature.
const boska = localFont({
  src: [
    { path: "./fonts/boska-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/boska-400-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-boska",
  display: "swap",
});
const supreme = localFont({
  src: [
    { path: "./fonts/supreme-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/supreme-500-normal.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-supreme",
  display: "swap",
});
const sign = Mrs_Saint_Delafield({ subsets: ["latin"], weight: "400", variable: "--font-sign", display: "block" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | ${site.role}`, template: `%s | ${site.name}` },
  description: site.description,
  keywords: [
    "Software Engineer",
    "AI Developer",
    "Full-Stack Developer",
    "Computer Science",
    "Machine Learning",
    "React",
    "Python",
    ".NET",
    "Arizona State University",
  ],
  authors: [{ name: site.name }],
  creator: site.name,
  alternates: { canonical: "./" },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: site.name,
    title: `${site.name} | ${site.role}`,
    description: site.description,
    url: site.url,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: `${site.name}, software engineer` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} | ${site.role}`,
    description: site.description,
    images: ["/og.png"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#17233f",
};

// Runs before first paint: night unless the visitor chose day last time. It also asks for the still picture
// straight away, and lets it fade in rather than pop if the network is slow.
const flags = `(function(){var t=null,r=document.documentElement;try{t=localStorage.getItem('theme')}catch(e){}if(t==='light')r.classList.add('light');if(!/Mac|iPhone|iPad/.test(navigator.platform))r.classList.add('pc');var m=/^\\/work\\/([a-z-]+)/.exec(location.pathname),i=new Image();i.fetchPriority='high';i.src='/town/'+(t==='light'?'day':'night')+'/'+(m?m[1]:'town')+(matchMedia('(max-width: 899px) and (orientation: portrait)').matches?'-phone':'')+'.webp';if(!i.complete){r.classList.add('waiting');i.onload=i.onerror=function(){r.classList.remove('waiting')}}})()`;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  jobTitle: site.role,
  url: site.url,
  email: `mailto:${site.email}`,
  alumniOf: { "@type": "CollegeOrUniversity", name: "Arizona State University" },
  sameAs: [site.github.href, site.linkedin.href, site.x.href],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${boska.variable} ${supreme.variable} ${sign.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: flags }} />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Header />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        {/* After the page, so a keyboard meets the words before the signs. */}
        <Town />
        <Map />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
        <Analytics />
      </body>
    </html>
  );
}

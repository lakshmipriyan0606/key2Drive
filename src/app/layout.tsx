import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SonnerToaster from "@/components/ui/SonnerToaster";
import FloatingContactBar from "@/components/ui/FloatingContactBar";
import VisitorTracker from "@/components/analytics/VisitorTracker";
import { getGlobalContent } from "@/lib/cms/pageContentRepository";
import { isNonProdPreviewEnv } from "@/lib/seo/seoRepository";

export const viewport: Viewport = {
  themeColor: "#11243D",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.key2drivers.in"),
  applicationName: "Key2Drive",
  title: {
    default: "Acting Driver in Chennai | Verified Car Drivers | Key2Drive",
    template: "%s | Key2Drive",
  },
  description:
    "Hire a verified acting driver in Chennai for your own car. Hourly, full-day, airport and outstation. 24/7 service, no surge pricing. Call or WhatsApp now.",
  authors: [{ name: "Key2Drive Mobility Solutions" }],
  creator: "Key2Drive Mobility Solutions",
  publisher: "Key2Drive",
  alternates: {
    canonical: "https://www.key2drivers.in",
  },
  openGraph: {
    title: "Acting Driver in Chennai | Verified Car Drivers | Key2Drive",
    description:
      "Hire a verified acting driver in Chennai for your own car. Hourly, full-day, airport and outstation. 24/7 service, no surge pricing. Call or WhatsApp now.",
    url: "https://www.key2drivers.in",
    siteName: "Key2Drive",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/images/chauffeur-indian.jpg",
        width: 1376,
        height: 768,
        alt: "Key2Drive Professional Acting Driver Services in Chennai",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Acting Driver in Chennai | Verified Car Drivers | Key2Drive",
    description:
      "Hire a verified acting driver in Chennai for your own car. Hourly, full-day, airport and outstation. 24/7 service, no surge pricing. Call or WhatsApp now.",
    images: ["/images/chauffeur-indian.jpg"],
  },
  robots: isNonProdPreviewEnv()
    ? {
        index: false,
        follow: false,
        googleBot: { index: false, follow: false },
      }
    : {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          "max-video-preview": -1,
          "max-image-preview": "large",
          "max-snippet": -1,
        },
      },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.ico",
    apple: "/icon.svg",
  },
  verification: {
    google: [
      "eU7vEXGN7UcHUyW0YTa711iVcarTTPqILCLkss7JWJ0",
      "bSPuOuFh4w3lG5g4PZulgojtRV65Gp-u3AwpJIo8PY0",
    ],
  },
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const gaId = process.env.NEXT_PUBLIC_GA_ID || "G-L9W9T6354J";
  const globalContent = await getGlobalContent();

  return (
    <html
      lang="en"
      className={`${inter.variable} ${manrope.variable} scroll-smooth font-sans h-full antialiased`}
    >
      <body className="min-h-screen bg-brand-warm-bg text-brand-text flex flex-col font-sans selection:bg-brand-orange/20 selection:text-brand-navy">
        {/* Google Analytics GA4 loaded afterInteractive per Core Web Vitals rules */}
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${gaId}', {
              page_path: window.location.pathname,
            });
          `}
        </Script>
        {/* Accessible skip link for keyboard & assistive technology users */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2.5 focus:bg-brand-orange focus:text-white focus:font-semibold focus:rounded-lg focus:shadow-xl focus:outline-none focus:ring-2 focus:ring-brand-navy focus:ring-offset-2"
        >
          Skip to main content
        </a>

        {/* Global Application Header */}
        <Header globalContent={globalContent} />

        {/* Main Semantic Landmark */}
        <main id="main-content" className="flex-1 focus:outline-none" tabIndex={-1}>
          {children}
        </main>

        {/* Global Application Footer */}
        <Footer globalContent={globalContent} />

        {/* Global Sticky Call & WhatsApp Instant Action Dock */}
        <FloatingContactBar globalContent={globalContent} />

        {/* Emil Kowalski Sonner Toast Notification Center */}
        <SonnerToaster />

        {/* Real-time Unique Visitor & Action Tracker */}
        <VisitorTracker />
      </body>
    </html>
  );
}

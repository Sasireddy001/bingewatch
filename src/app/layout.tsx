import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navigation from "@/components/layout/Navigation";
import { Footer } from "@/components/layout/Footer";
import { AuthProvider } from "@/contexts/AuthContext";
import { AnalyticsProvider } from "@/contexts/AnalyticsContext";
import MiniPlayer from "@/components/player/MiniPlayer";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SasiHub - Premium Entertainment Archive",
  description: "Every movie, anime, series, and game I've explored, organized in one place.",
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: '/favicon.svg',
  },
  openGraph: {
    title: "SasiHub - Premium Entertainment Archive",
    description: "Every movie, anime, series, and game I've explored, organized in one place.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "SasiHub - Premium Entertainment Archive",
    description: "Every movie, anime, series, and game I've explored, organized in one place.",
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'SasiHub - Premium Entertainment Archive',
    description: 'Every movie, anime, series, and game I\'ve explored, organized in one place.',
    url: 'https://sasihub.vercel.app',
  };

  return (
    <html lang="en" className="dark" style={{ width: '100%', overflowX: 'hidden' }}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className={inter.className} style={{ width: '100%', overflowX: 'hidden', margin: 0, padding: 0 }}>
        <AuthProvider>
          <AnalyticsProvider>
            <Navigation />
            <main className="min-h-screen" style={{ width: '100%', maxWidth: '100%', overflowX: 'hidden', margin: 0, padding: 0 }}>
              {children}
            </main>
            <Footer />
            <MiniPlayer />
          </AnalyticsProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

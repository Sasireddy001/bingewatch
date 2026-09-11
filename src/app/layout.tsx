import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navigation from "@/components/layout/Navigation";
import { Footer } from "@/components/layout/Footer";
import { AuthProvider } from "@/contexts/AuthContext";
import { AnalyticsProvider } from "@/contexts/AnalyticsContext";
import MiniPlayer from "@/components/player/MiniPlayer";
import { CatalogLoader } from "@/components/CatalogLoader";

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
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" style={{ width: '100%', overflowX: 'hidden' }}>
      <body className={inter.className} style={{ width: '100%', overflowX: 'hidden' }}>
        <AuthProvider>
          <AnalyticsProvider>
            <CatalogLoader />
            <Navigation />
            <main className="min-h-screen" style={{ width: '100%', overflowX: 'hidden' }}>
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

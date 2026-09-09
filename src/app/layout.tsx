import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navigation from "@/components/layout/Navigation";
import MobileHeader from "@/components/layout/MobileHeader";
import BottomNav from "@/components/layout/BottomNav";
import { Footer } from "@/components/layout/Footer";
import { AuthProvider } from "@/contexts/AuthContext";
import { AnalyticsProvider } from "@/contexts/AnalyticsContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SasiHub - Premium Entertainment Archive",
  description: "Every movie, anime, series, and game I've explored, organized in one place.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        <AuthProvider>
          <AnalyticsProvider>
            <Navigation />
            <MobileHeader />
            <main className="min-h-screen">
              {children}
            </main>
            <Footer />
            <BottomNav />
          </AnalyticsProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

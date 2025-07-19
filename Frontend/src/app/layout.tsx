import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { AuthProvider } from '@/contexts/auth-context'

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AquaLink - Smart Fish Pond Management",
  description: "Revolutionize your aquaculture operations with smart monitoring, automation, and AI-driven insights for optimal fish pond management.",
  keywords: "fish pond management, aquaculture, smart farming, water quality monitoring, fish health, pond automation, aquafarming, fish production",
  authors: [{ name: "AquaLink Team" }],
  creator: "AquaLink",
  publisher: "AquaLink",
  openGraph: {
    title: "AquaLink - Smart Fish Pond Management",
    description: "Revolutionize your aquaculture operations with smart monitoring, automation, and AI-driven insights for optimal fish pond management.",
    type: "website",
    locale: "en_US",
    siteName: "AquaLink",
  },
  twitter: {
    card: "summary_large_image",
    title: "AquaLink - Smart Fish Pond Management",
    description: "Revolutionize your aquaculture operations with smart monitoring, automation, and AI-driven insights for optimal fish pond management.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AuthProvider>
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">
              {children}
            </main>
            <Footer />
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}

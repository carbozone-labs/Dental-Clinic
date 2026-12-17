import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import BookingProvider from "@/components/BookingProvider";
import ClinicChatbot from "@/components/ClinicChatbot";
import "./globals.css";

// Self-hosted copies of the Google Fonts, so the build needs no network access.
const inter = localFont({
  src: "./fonts/inter-latin-wght-normal.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});

const jakarta = localFont({
  src: "./fonts/plus-jakarta-sans-latin-wght-normal.woff2",
  variable: "--font-jakarta",
  weight: "200 800",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Demo Dental Clinic | Website Demo",
  description: "Interactive demo of a dental clinic website.",
  // Demo build: keep it out of search results until the clinic approves it.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#0F766E", viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`} data-scroll-behavior="smooth">
      <body className="font-sans antialiased">
        <BookingProvider>
          {children}
          <ClinicChatbot />
        </BookingProvider>
      </body>
    </html>
  );
}

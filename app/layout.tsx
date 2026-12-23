import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileCallBar from "@/components/MobileCallBar";
import { site } from "@/lib/site";
import "./globals.css";

// Inter: the same font as the logo design.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// This is what shows in the browser tab and in Google results.
export const metadata: Metadata = {
  title: `${site.name} | Lawn Care`,
  description: site.description,
};

// The layout wraps every page. {children} is where the current page goes.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <MobileCallBar />
      </body>
    </html>
  );
}

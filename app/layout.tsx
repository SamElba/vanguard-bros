import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileCallBar from "@/components/MobileCallBar";
import { siteUrl } from "@/lib/seo";
import { site } from "@/lib/site";
import "./globals.css";

// Inter: the same font as the logo design.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// This is what shows in the browser tab, in Google results, and in the
// preview card when someone shares your link in a text or on social media.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl), // turns "/hero.jpg" into a full link
  title: `${site.name} | Lawn Care in ${site.serviceArea}`,
  description: site.description,
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `${site.name} | Lawn Care`,
    description: site.description,
    images: [{ url: site.heroImage, alt: `A lawn cut by ${site.name}` }],
    locale: "en_CA",
  },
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

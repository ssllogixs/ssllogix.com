import type { Metadata } from "next";
import { Outfit, Inter } from "next/font/google";
import { Toaster } from "sonner";
import { getSiteSettings } from "@/server/site-data";
import { themeToCssVariables } from "@/lib/theme";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: settings.seo.defaultTitle,
      template: settings.seo.titleTemplate,
    },
    description: settings.seo.defaultDescription,
    openGraph: {
      type: "website",
      siteName: settings.brand.name,
      title: settings.seo.defaultTitle,
      description: settings.seo.defaultDescription,
      images: [{ url: settings.seo.ogImage || "/brand/og-default.svg", width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: settings.seo.defaultTitle,
      description: settings.seo.defaultDescription,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();
  const cssVars = themeToCssVariables(settings.theme);

  return (
    <html
      lang="en"
      className={`${outfit.variable} ${inter.variable}`}
      style={cssVars as React.CSSProperties}
    >
      <body className="min-h-screen antialiased selection:bg-[#00D4FF]/30 selection:text-white">
        {children}
        <Toaster
          theme="dark"
          position="bottom-center"
          toastOptions={{
            style: {
              background: "#0B1A42",
              border: "1px solid rgba(0, 212, 255, 0.25)",
              color: "#F4F7FC",
            },
          }}
        />
      </body>
    </html>
  );
}

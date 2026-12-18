import Navbar from "../components/navbar";
import { LanguageProvider } from "@/components/language-provider";
import { ThemeProvider } from "@/components/theme-provider";
import { isLanguage, SUPPORTED_LANGUAGES, t, type Language } from "@/lib/i18n";
import { getPageUrl, getSiteUrl } from "@/lib/site";
import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const LOCALE_MAP: Record<Language, string> = {
  pt: "pt_BR",
  en: "en_US",
  es: "es_ES",
};

type LayoutProps = {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
};

// Only the generated languages exist in the static export.
export const dynamicParams = false;

export function generateStaticParams() {
  return SUPPORTED_LANGUAGES.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Lets the page use the whole screen of notched iPhones; the header and
  // content add the safe-area insets themselves.
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1220" },
  ],
};

export async function generateMetadata({
  params,
}: Pick<LayoutProps, "params">): Promise<Metadata> {
  const { lang } = await params;
  const language = isLanguage(lang) ? lang : "pt";
  const canonical = getPageUrl(language);

  return {
    metadataBase: getSiteUrl(),
    title: t(language, "metaTitle"),
    description: t(language, "metaDescription"),
    applicationName: "Don't Freeze My Beer",
    authors: {
      name: "Tiago Lucas Flach",
      url: "https://github.com/tiagoFlach",
    },
    category: "Food & Drink",
    robots: { index: true, follow: true },
    keywords: t(language, "metaKeywords").split(", "),
    formatDetection: { telephone: false },
    appleWebApp: { title: "Don't Freeze", statusBarStyle: "default" },
    alternates: {
      canonical,
      languages: Object.fromEntries(
        SUPPORTED_LANGUAGES.map((code) => [code, getPageUrl(code)]),
      ),
    },
    openGraph: {
      type: "website",
      url: canonical,
      locale: LOCALE_MAP[language],
      siteName: t(language, "appName"),
      title: t(language, "metaTitle"),
      description: t(language, "metaDescription"),
    },
    twitter: {
      card: "summary",
      title: t(language, "metaTitle"),
      description: t(language, "metaDescription"),
    },
  };
}

export default async function LanguageLayout({
  children,
  params,
}: LayoutProps) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();

  return (
    <html lang={lang} suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <LanguageProvider language={lang}>
            <Navbar />
            <div className="safe-x safe-bottom">
              <div className="mx-auto mb-16 max-w-5xl px-3 sm:px-4">
                <main>{children}</main>
              </div>
            </div>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

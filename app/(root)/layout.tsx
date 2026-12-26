import type { Metadata } from "next";
import { t } from "@/lib/i18n";
import { getLanguageAlternates, getPageUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Don't Freeze My Beer",
  description: t("pt", "metaDescription"),
  robots: { index: true, follow: true },
  alternates: {
    canonical: getPageUrl(""),
    languages: getLanguageAlternates(),
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt">
      <body>{children}</body>
    </html>
  );
}

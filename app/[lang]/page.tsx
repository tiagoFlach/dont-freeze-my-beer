import { Snowflake } from "lucide-react";
import { Calculator } from "@/components/Calculator";
import { ChillGuide } from "@/components/ChillGuide";
import { FormulaCard } from "@/components/FormulaCard";
import { isLanguage, t } from "@/lib/i18n";
import { notFound } from "next/navigation";

type PageProps = {
  params: Promise<{ lang: string }>;
};

/**
 * Server component: the hero and the explanation are static HTML, and only the
 * calculator hydrates on the client.
 */
export default async function Home({ params }: PageProps) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();

  return (
    <div className="space-y-6">
      <section className="space-y-3 pt-2 pb-2 text-center sm:pt-6 sm:pb-4">
        <Snowflake
          className="mx-auto size-10 animate-[spin_48s_linear_infinite] text-primary motion-reduce:animate-none sm:size-12"
          aria-hidden="true"
        />
        <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-balance sm:text-5xl">
          {t(lang, "heroTitle")}
        </h1>
        <p className="mx-auto max-w-2xl text-base text-pretty text-muted-foreground sm:text-lg">
          {t(lang, "heroSubtitle")}
        </p>
      </section>

      <Calculator />

      <ChillGuide language={lang} />

      <FormulaCard language={lang} />
    </div>
  );
}

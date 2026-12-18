import { Beer, FlaskConical, Martini, Wine } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DRINK_TYPES, type DrinkType } from "@/lib/cooling";
import { optionLabels, t, type Language } from "@/lib/i18n";

const drinkIcons = { beer: Beer, wine: Wine, spirits: Martini } as const;

const NEWTON_FORMULA = `
<math xmlns="http://www.w3.org/1998/Math/MathML" display="block">
  <semantics>
    <mrow>
      <mi>T</mi><mo>(</mo><mi>t</mi><mo>)</mo>
      <mo>=</mo>
      <msub><mi>T</mi><mi>s</mi></msub>
      <mo>+</mo>
      <mrow>
        <mo>(</mo>
        <msub><mi>T</mi><mn>0</mn></msub>
        <mo>−</mo>
        <msub><mi>T</mi><mi>s</mi></msub>
        <mo>)</mo>
      </mrow>
      <mo>·</mo>
      <msup>
        <mi mathvariant="normal">e</mi>
        <mrow><mo>−</mo><mi>k</mi><mi>t</mi></mrow>
      </msup>
    </mrow>
    <annotation encoding="application/x-tex">T(t) = T_s + (T_0 - T_s) \\cdot e^{-kt}</annotation>
  </semantics>
</math>`;

const SOURCES = [
  {
    label: "OpenStax",
    href: "https://openstax.org/books/calculus-volume-2/pages/4-3-separable-equations#fs-id1170571198014",
  },
  {
    label: "SINTEF",
    href: "https://blog.sintef.com/energy/efficient-way-to-cool-a-drink/",
  },
  {
    label: "Wikipedia",
    href: "https://en.wikipedia.org/wiki/Ethanol_(data_page)#Properties_of_aqueous_ethanol_solutions",
  },
];

/** Static explanation of the model, rendered on the server. */
export function FormulaCard({ language }: { language: Language }) {
  const variables = [
    ["T(t)", t(language, "formulaDescriptionT").replace("T(t) = ", "")],
    ["Tₛ", t(language, "formulaDescriptionTs").replace("T_s = ", "")],
    ["T₀", t(language, "formulaDescriptionT0")],
    ["k", t(language, "formulaDescriptionTk").replace("k = ", "")],
    ["t", t(language, "formulaDescriptionTime")],
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <FlaskConical className="size-5 text-primary" aria-hidden="true" />
          {t(language, "formulaTitle")}
        </CardTitle>
        <CardDescription>{t(language, "formulaSubtitle")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div
          className="overflow-x-auto rounded-lg border border-border bg-muted/50 p-4 text-xl text-primary md:text-2xl"
          dangerouslySetInnerHTML={{ __html: NEWTON_FORMULA }}
        />

        <ul className="space-y-1.5 text-sm text-muted-foreground">
          {variables.map(([symbol, description]) => (
            <li key={symbol} className="flex items-start gap-2">
              <code className="w-8 shrink-0 font-mono font-semibold text-foreground">
                {symbol}
              </code>
              <span>{description}</span>
            </li>
          ))}
        </ul>

        <p className="text-sm text-muted-foreground">
          {t(language, "formulaAssumptions")} {t(language, "formulaEstimate")}
        </p>

        <div className="space-y-2">
          <h3 className="text-sm font-semibold tracking-wider text-muted-foreground uppercase">
            {t(language, "idealTempsTitle")}
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {(Object.keys(DRINK_TYPES) as DrinkType[]).map((drink) => {
              const Icon = drinkIcons[drink];
              return (
                <div
                  key={drink}
                  className="flex flex-col items-center gap-1 rounded-lg border border-border bg-muted/30 p-3 text-center"
                >
                  <Icon className="size-5 text-primary" aria-hidden="true" />
                  <span className="text-xs text-muted-foreground">
                    {optionLabels.drinkType[drink][language]}
                  </span>
                  <span className="text-lg font-bold text-foreground tabular-nums">
                    {DRINK_TYPES[drink].idealTemp}°C
                  </span>
                  <span className="text-[11px] text-muted-foreground tabular-nums">
                    {t(language, "freezingPointLabel", {
                      temp: DRINK_TYPES[drink].freezingPoint,
                    })}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
      <CardFooter className="justify-end">
        <span className="text-right text-sm">
          {t(language, "sourceLabel")}:{" "}
          {SOURCES.map((source, index) => (
            <span key={source.href}>
              {index > 0 && ", "}
              <a
                className="text-blue-500 hover:underline"
                href={source.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {source.label}
              </a>
            </span>
          ))}
        </span>
      </CardFooter>
    </Card>
  );
}

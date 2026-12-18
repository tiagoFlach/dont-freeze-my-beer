"use client";

import { memo } from "react";
import { useLanguage } from "@/components/language-provider";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  calculateK,
  CONTAINER_MATERIALS,
  COOLING_RATE_MODEL,
  DRINK_TYPES,
  type CoolingParams,
} from "@/lib/cooling";
import { t, type Language } from "@/lib/i18n";

const RATE_FORMULA = `
<math xmlns="http://www.w3.org/1998/Math/MathML" display="block">
  <mi>k</mi><mo>=</mo><msub><mi>k</mi><mtext>ref</mtext></msub>
  <mo>·</mo><mi>c</mi><mo>·</mo>
  <mfrac><msub><mi>C</mi><mtext>ref</mtext></msub><mi>C</mi></mfrac>
  <mo>·</mo><mfrac><mi>m</mi><msub><mi>m</mi><mtext>ref</mtext></msub></mfrac>
  <mo>·</mo><msup>
    <mrow><mo>(</mo><mfrac><msub><mi>V</mi><mtext>ref</mtext></msub><mi>V</mi></mfrac><mo>)</mo></mrow>
    <mi>α</mi>
  </msup>
</math>`;

const formatters = new Map<Language, Intl.NumberFormat>();
function format(language: Language, value: number) {
  let formatter = formatters.get(language);
  if (!formatter) {
    formatter = new Intl.NumberFormat(language, {
      maximumFractionDigits: 6,
      useGrouping: false,
    });
    formatters.set(language, formatter);
  }
  return formatter.format(value);
}

/** The cooling constant of the selected options, factor by factor. */
export const RateBreakdown = memo(function RateBreakdown({
  params,
}: {
  params: CoolingParams;
}) {
  const { language } = useLanguage();
  const f = (value: number) => format(language, value);
  const heatCapacity = DRINK_TYPES[params.drinkType].heatCapacity;
  const material = CONTAINER_MATERIALS[params.material].mult;
  const volume = Number(params.size);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">
          {t(language, "rateCalculationTitle")}
        </CardTitle>
        <CardDescription>{t(language, "rateRounded")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div
          className="overflow-x-auto rounded-lg border border-border bg-muted/50 p-4 text-lg text-primary"
          dangerouslySetInnerHTML={{ __html: RATE_FORMULA }}
        />
        <p className="text-sm font-medium break-words text-foreground tabular-nums">
          k ≈ {f(COOLING_RATE_MODEL.referenceK)} ·{" "}
          {f(COOLING_RATE_MODEL.calibrationFactor)} · ({f(DRINK_TYPES.beer.heatCapacity)} /{" "}
          {f(heatCapacity)}) · ({f(material)} / {f(CONTAINER_MATERIALS.aluminum.mult)}) · (
          {f(COOLING_RATE_MODEL.referenceVolume)} / {f(volume)})
          <sup>{f(COOLING_RATE_MODEL.volumeExponent)}</sup>
          {" ≈ "}
          {f(calculateK(params))} min⁻¹
        </p>
        <ul className="space-y-1 text-sm text-muted-foreground">
          <li>
            <span className="font-medium text-foreground">
              k<sub>ref</sub>
            </span>
            {" — "}
            {t(language, "rateReference")}: {f(COOLING_RATE_MODEL.referenceK)} min⁻¹
          </li>
          <li>
            <span className="font-medium text-foreground">c</span>
            {" — "}
            {t(language, "rateCalibration")}: {f(COOLING_RATE_MODEL.calibrationFactor)}
          </li>
          <li>
            <span className="font-medium text-foreground">
              C<sub>ref</sub> / C
            </span>
            {" — "}
            {t(language, "rateDrink")}: {f(DRINK_TYPES.beer.heatCapacity)} / {f(heatCapacity)} kJ/(L·K)
          </li>
          <li>
            <span className="font-medium text-foreground">
              m / m<sub>ref</sub>
            </span>
            {" — "}
            {t(language, "rateMaterial")}: {f(material)} / {f(CONTAINER_MATERIALS.aluminum.mult)}
          </li>
          <li>
            <span className="font-medium text-foreground">
              V<sub>ref</sub> / V
            </span>
            {" — "}
            {t(language, "rateVolume")}: {f(COOLING_RATE_MODEL.referenceVolume)} / {f(volume)} ml
          </li>
          <li>
            <span className="font-medium text-foreground">α</span>
            {" — "}
            {t(language, "rateExponent")}: {f(COOLING_RATE_MODEL.volumeExponent)}
          </li>
        </ul>
      </CardContent>
    </Card>
  );
});

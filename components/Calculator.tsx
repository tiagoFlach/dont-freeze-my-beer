"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { AlertTriangle, Snowflake } from "lucide-react";
import { CoolingForm } from "@/components/CoolingForm";
import { CoolingChart } from "@/components/CoolingChart";
import { RateBreakdown } from "@/components/RateBreakdown";
import { ResultStatsCard } from "@/components/ResultStatsCard";
import { useLanguage } from "@/components/language-provider";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  COOLING_METHODS,
  DRINK_TYPES,
  FRIDGE_MIN_MARGIN,
  generateCoolingData,
  getFreezeAlertTemp,
  getTimeToFreezeAlert,
  getTimeToTarget,
  type CoolingParams,
} from "@/lib/cooling";
import { t } from "@/lib/i18n";

const DEFAULT_PARAMS: CoolingParams = {
  drinkType: "beer",
  initialTemp: 25,
  material: "aluminum",
  size: "350",
  method: "freezer",
};

/**
 * Holds the form state and derives every result from it during render, so a
 * change costs one render instead of an effect followed by a second update.
 */
export function Calculator() {
  const { language } = useLanguage();
  const [params, setParams] = useState<CoolingParams>(DEFAULT_PARAMS);
  // Dragging the slider updates the form at once; the chart may lag a frame
  // behind on slow phones instead of blocking the drag.
  const deferredParams = useDeferredValue(params);

  const result = useMemo(() => {
    const cooling = generateCoolingData(deferredParams);
    const freezeTime = getTimeToFreezeAlert(deferredParams);
    const fridgeMinTemp =
      COOLING_METHODS.fridge.ambientTemp + FRIDGE_MIN_MARGIN;
    const fridgeMinTime =
      deferredParams.method === "fridge"
        ? getTimeToTarget(fridgeMinTemp, deferredParams)
        : Infinity;

    return { ...cooling, freezeTime, fridgeMinTemp, fridgeMinTime };
  }, [deferredParams]);

  const idealTemp = DRINK_TYPES[deferredParams.drinkType].idealTemp;
  const hasFreezeAlert = Number.isFinite(result.freezeTime);
  const freezeTimeLabel = Math.round(result.freezeTime);
  const minutes = t(language, "minutesShort");

  const fridgeMinNote = Number.isFinite(result.fridgeMinTime)
    ? `${t(language, "fridgeMinTimeLabel", { temp: result.fridgeMinTemp })}: ${Math.round(result.fridgeMinTime)} ${minutes}`
    : undefined;

  const chartDescription =
    deferredParams.initialTemp <= idealTemp
      ? t(language, "chartAlreadyCool")
      : Number.isFinite(result.timeToIdeal)
        ? t(language, "chartIdealBadge", {
            temp: idealTemp,
            time: result.timeToIdeal,
          })
        : t(language, "chartUnreachable");

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12 lg:gap-6">
      <div className="lg:col-span-5">
        <CoolingForm params={params} onChange={setParams} />
      </div>

      <div className="space-y-4 lg:col-span-7" aria-live="polite">
        <h2 className="sr-only">{t(language, "resultTitle")}</h2>
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <ResultStatsCard
            label={t(language, "estimatedTime")}
            value={
              Number.isFinite(result.timeToIdeal) ? result.timeToIdeal : "∞"
            }
            unit={minutes}
            valueClassName="text-primary"
            note={fridgeMinNote}
          />
          <ResultStatsCard
            label={t(language, "targetTemp")}
            value={idealTemp}
            unit="°C"
            valueClassName="text-sky-500"
          />
        </div>

        {hasFreezeAlert && (
          <Card
            role="alert"
            className="animate-in fade-in slide-in-from-top-2 border-amber-300 bg-amber-50 duration-300 dark:border-amber-500/50 dark:bg-amber-500/10"
          >
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-950 dark:text-card-foreground">
                <AlertTriangle
                  className="size-5 shrink-0 text-amber-700 dark:text-amber-400"
                  aria-hidden="true"
                />
                {t(language, "freezeAlertTitle")}
              </CardTitle>
              <CardDescription className="text-amber-900 dark:text-amber-200/80">
                {t(language, "freezeAlertDescription", {
                  temp: getFreezeAlertTemp(deferredParams.drinkType),
                  time: freezeTimeLabel,
                })}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <div className="text-4xl font-black text-amber-800 tabular-nums dark:text-amber-400">
                {freezeTimeLabel}
                <span className="ml-1 text-base">{minutes}</span>
              </div>
              <Snowflake
                className="size-8 text-amber-700 dark:text-amber-300/80"
                aria-hidden="true"
              />
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-xl">
              {t(language, "chartTitle")}
            </CardTitle>
            <CardAction>
              <span className="inline-flex items-center rounded-full border border-primary/30 bg-primary/15 px-2.5 py-1 text-xs font-semibold tracking-wider whitespace-nowrap text-primary uppercase">
                {t(language, "chartIdealLabel")} {idealTemp}°C
              </span>
            </CardAction>
            <CardDescription>{chartDescription}</CardDescription>
          </CardHeader>
          <CardContent className="px-2 sm:px-6">
            <CoolingChart
              data={result.data}
              timeToIdeal={result.timeToIdeal}
              idealTemp={idealTemp}
            />
          </CardContent>
          <CardFooter className="justify-center text-center text-sm text-muted-foreground italic">
            {t(language, "footnote")}
          </CardFooter>
        </Card>

        <RateBreakdown params={deferredParams} />
      </div>
    </div>
  );
}

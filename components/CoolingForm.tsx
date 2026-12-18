"use client";

import { memo } from "react";
import {
  Beer,
  BottleWine,
  ChevronDown,
  Martini,
  Package,
  Recycle,
  Snowflake,
  Thermometer,
  ThermometerSnowflake,
  Wine,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useLanguage } from "@/components/language-provider";
import {
  CONTAINER_MATERIALS,
  CONTAINER_SIZES,
  COOLING_METHODS,
  DRINK_TYPES,
  type CoolingParams,
  type DrinkType,
} from "@/lib/cooling";
import { optionLabels, t } from "@/lib/i18n";

const TEMP_RANGE = { min: 0, max: 40, step: 1 };
const TEMP_TICKS = [0, 10, 20, 30, 40];

const drinkIcons = { beer: Beer, wine: Wine, spirits: Martini } as const;
const materialIcons = {
  glass: BottleWine,
  aluminum: Package,
  plastic: Recycle,
} as const;
const methodIcons = {
  fridge: Thermometer,
  freezerCompartment: Snowflake,
  freezer: ThermometerSnowflake,
} as const;

type OptionCardProps = {
  value: string;
  label: string;
  detail?: string;
  Icon: React.ComponentType<{ className?: string }>;
};

function OptionCard({ value, label, detail, Icon }: OptionCardProps) {
  return (
    <label className="flex min-h-11 cursor-pointer flex-col items-center gap-2 rounded-lg border border-border bg-muted/30 p-3 text-center text-sm transition-colors select-none hover:border-primary/60 has-checked:border-primary/60 has-checked:bg-primary/10 has-focus-visible:ring-2 has-focus-visible:ring-primary/40">
      <RadioGroupItem value={value} className="sr-only" />
      <Icon className="size-5 text-primary" aria-hidden="true" />
      <span className="text-xs text-muted-foreground">
        {label}
        {detail && (
          <span className="block font-medium text-foreground">{detail}</span>
        )}
      </span>
    </label>
  );
}

interface CoolingFormProps {
  params: CoolingParams;
  onChange: React.Dispatch<React.SetStateAction<CoolingParams>>;
}

export const CoolingForm = memo(function CoolingForm({
  params,
  onChange,
}: CoolingFormProps) {
  const { language } = useLanguage();
  const sizes: readonly string[] = CONTAINER_SIZES[params.drinkType];
  const fill =
    ((params.initialTemp - TEMP_RANGE.min) / (TEMP_RANGE.max - TEMP_RANGE.min)) *
    100;

  const update = <K extends keyof CoolingParams>(
    key: K,
    value: CoolingParams[K],
  ) => onChange((prev) => ({ ...prev, [key]: value }));

  // Picking a drink keeps the size when it exists for that drink, otherwise
  // takes its first size, in the same update.
  const changeDrink = (drinkType: DrinkType) =>
    onChange((prev) => {
      const available: readonly string[] = CONTAINER_SIZES[drinkType];
      return {
        ...prev,
        drinkType,
        size: available.includes(prev.size) ? prev.size : available[0],
      };
    });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">{t(language, "settingsTitle")}</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="grid gap-6" onSubmit={(event) => event.preventDefault()}>
          <fieldset className="space-y-2">
            <legend className="mb-2 text-sm leading-none font-medium">
              {t(language, "formDrinkTypeLabel")}
            </legend>
            <RadioGroup
              className="grid grid-cols-3 gap-2"
              value={params.drinkType}
              onValueChange={(value) => changeDrink(value as DrinkType)}
            >
              {(Object.keys(DRINK_TYPES) as DrinkType[]).map((key) => (
                <OptionCard
                  key={key}
                  value={key}
                  Icon={drinkIcons[key]}
                  label={optionLabels.drinkType[key][language]}
                />
              ))}
            </RadioGroup>
          </fieldset>

          <Field>
            <div className="flex items-center justify-between">
              <FieldLabel htmlFor="initialTemp">
                {t(language, "formInitialTempLabel")}
              </FieldLabel>
              <output
                htmlFor="initialTemp"
                className="text-sm font-medium text-foreground tabular-nums"
              >
                {params.initialTemp}°C
              </output>
            </div>
            <div className="space-y-1">
              <input
                id="initialTemp"
                type="range"
                min={TEMP_RANGE.min}
                max={TEMP_RANGE.max}
                step={TEMP_RANGE.step}
                value={params.initialTemp}
                onChange={(event) =>
                  update("initialTemp", Number(event.target.value))
                }
                className="range-slider"
                style={{ "--range-fill": `${fill}%` } as React.CSSProperties}
              />
              <div
                className="relative mx-3.5 h-4 text-xs text-muted-foreground tabular-nums"
                aria-hidden="true"
              >
                {TEMP_TICKS.map((tick) => (
                  <span
                    key={tick}
                    className="absolute -translate-x-1/2"
                    style={{
                      left: `${((tick - TEMP_RANGE.min) / (TEMP_RANGE.max - TEMP_RANGE.min)) * 100}%`,
                    }}
                  >
                    {tick}
                  </span>
                ))}
              </div>
            </div>
          </Field>

          <Field>
            <FieldLabel htmlFor="size">{t(language, "formSizeLabel")}</FieldLabel>
            {/* A native select opens the iOS picker wheel and needs no JavaScript. */}
            <div className="relative">
              <select
                id="size"
                value={params.size}
                onChange={(event) => update("size", event.target.value)}
                className="h-11 w-full cursor-pointer appearance-none rounded-md border border-input bg-transparent pr-10 pl-3 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30"
              >
                {sizes.map((key) => (
                  <option key={key} value={key}>
                    {optionLabels.size[key as keyof typeof optionLabels.size]?.[
                      language
                    ] ?? `${key} ml`}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
            </div>
          </Field>

          <fieldset className="space-y-2">
            <legend className="mb-2 text-sm leading-none font-medium">
              {t(language, "formMaterialLabel")}
            </legend>
            <RadioGroup
              className="grid grid-cols-3 gap-2"
              value={params.material}
              onValueChange={(value) =>
                update("material", value as CoolingParams["material"])
              }
            >
              {(
                Object.keys(CONTAINER_MATERIALS) as CoolingParams["material"][]
              ).map((key) => (
                <OptionCard
                  key={key}
                  value={key}
                  Icon={materialIcons[key]}
                  label={optionLabels.material[key][language]}
                />
              ))}
            </RadioGroup>
          </fieldset>

          <fieldset className="space-y-2" aria-describedby="method-temperature-help">
            <legend className="mb-2 text-sm leading-none font-medium">
              {t(language, "formMethodLabel")}
            </legend>
            <RadioGroup
              className="grid grid-cols-3 gap-2"
              value={params.method}
              onValueChange={(value) =>
                update("method", value as CoolingParams["method"])
              }
            >
              {(
                Object.entries(COOLING_METHODS) as [
                  CoolingParams["method"],
                  { ambientTemp: number },
                ][]
              ).map(([key, { ambientTemp }]) => (
                <OptionCard
                  key={key}
                  value={key}
                  Icon={methodIcons[key]}
                  detail={`${ambientTemp}°C`}
                  label={optionLabels.method[key][language]}
                />
              ))}
            </RadioGroup>
            <FieldDescription
              id="method-temperature-help"
              className="text-xs text-muted-foreground"
            >
              <strong>{t(language, "formMethodTempNote")}</strong>{" "}
              {t(language, "formMethodTempHelp")}
            </FieldDescription>
          </fieldset>
        </form>
      </CardContent>
    </Card>
  );
});

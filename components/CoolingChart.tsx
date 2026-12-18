"use client";

import { memo, useEffect, useId, useMemo, useRef, useState } from "react";
import { useLanguage } from "@/components/language-provider";
import type { CoolingPoint } from "@/lib/cooling";
import { t } from "@/lib/i18n";

interface CoolingChartProps {
  data: CoolingPoint[];
  timeToIdeal: number;
  idealTemp: number;
}

const HEIGHT = 300;
const MARGIN = { top: 28, right: 16, bottom: 40, left: 44 };

/** Round step (1, 2, 5 × 10ⁿ) that splits `span` into about `count` parts. */
function niceStep(span: number, count: number) {
  const raw = span / Math.max(count, 1);
  const power = 10 ** Math.floor(Math.log10(raw));
  const fraction = raw / power;
  const nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
  return nice * power;
}

function ticks(min: number, max: number, step: number) {
  const values: number[] = [];
  for (let value = Math.ceil(min / step) * step; value <= max + 1e-9; value += step) {
    values.push(Math.round(value * 100) / 100);
  }
  return values;
}

/** Width of the element, kept up to date on resize and rotation. */
function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.round(entry.contentRect.width)),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return [ref, width] as const;
}

/**
 * Lightweight SVG line chart. It replaces Recharts, which added about 100 kB of
 * JavaScript for a single curve. Touch: drag sideways to read values; vertical
 * swipes still scroll the page.
 */
export const CoolingChart = memo(function CoolingChart({
  data,
  timeToIdeal,
  idealTemp,
}: CoolingChartProps) {
  const { language } = useLanguage();
  const gradientId = useId();
  const [containerRef, width] = useWidth<HTMLDivElement>();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const chart = useMemo(() => {
    if (width === 0 || data.length < 2) return null;

    const innerWidth = Math.max(width - MARGIN.left - MARGIN.right, 1);
    const innerHeight = HEIGHT - MARGIN.top - MARGIN.bottom;
    const maxTime = data[data.length - 1].time;
    const temps = data.map((point) => point.temp);
    const yStep = niceStep(
      Math.max(...temps, idealTemp) - Math.min(...temps, idealTemp) || 1,
      5,
    );
    const yMin = Math.floor(Math.min(...temps, idealTemp) / yStep) * yStep;
    const yMax = Math.ceil(Math.max(...temps, idealTemp) / yStep) * yStep;
    const xStep = niceStep(maxTime, width < 480 ? 4 : 6);

    const x = (time: number) => MARGIN.left + (time / maxTime) * innerWidth;
    const y = (temp: number) =>
      MARGIN.top + ((yMax - temp) / (yMax - yMin || 1)) * innerHeight;

    const line = data
      .map((point, index) => `${index ? "L" : "M"}${x(point.time).toFixed(1)},${y(point.temp).toFixed(1)}`)
      .join("");
    const area = `${line}L${x(maxTime).toFixed(1)},${y(yMin)}L${x(0)},${y(yMin)}Z`;

    return {
      innerWidth,
      innerHeight,
      maxTime,
      x,
      y,
      line,
      area,
      xTicks: ticks(0, maxTime, xStep),
      yTicks: ticks(yMin, yMax, yStep),
    };
  }, [data, idealTemp, width]);

  const pickPoint = (event: React.PointerEvent<SVGSVGElement>) => {
    if (!chart) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - bounds.left - MARGIN.left) / chart.innerWidth;
    const index = Math.round(Math.min(Math.max(ratio, 0), 1) * (data.length - 1));
    setActiveIndex(index);
  };

  const active = activeIndex !== null ? data[activeIndex] : null;
  const first = data[0];
  const last = data[data.length - 1];
  const hasFiniteTime = Number.isFinite(timeToIdeal) && timeToIdeal > 0;
  const minutes = t(language, "chartTooltipMin");

  return (
    <div ref={containerRef} className="relative w-full" style={{ height: HEIGHT }}>
      {chart && (
        <svg
          width={width}
          height={HEIGHT}
          className="block touch-pan-y select-none"
          role="img"
          aria-label={t(language, "chartAriaLabel", {
            time: last.time,
            start: first.temp,
            end: last.temp,
          })}
          onPointerDown={pickPoint}
          onPointerMove={pickPoint}
          onPointerLeave={(event) => {
            if (event.pointerType === "mouse") setActiveIndex(null);
          }}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" className="[stop-color:var(--primary)]" stopOpacity={0.25} />
              <stop offset="100%" className="[stop-color:var(--primary)]" stopOpacity={0} />
            </linearGradient>
          </defs>

          {/* Grid and axes */}
          <g className="text-[11px] tabular-nums sm:text-xs" aria-hidden="true">
            {chart.yTicks.map((tick) => (
              <g key={`y${tick}`}>
                <line
                  x1={MARGIN.left}
                  x2={MARGIN.left + chart.innerWidth}
                  y1={chart.y(tick)}
                  y2={chart.y(tick)}
                  className="stroke-muted-foreground/20"
                  strokeDasharray="3 3"
                />
                <text
                  x={MARGIN.left - 8}
                  y={chart.y(tick)}
                  dy="0.32em"
                  textAnchor="end"
                  className="fill-muted-foreground"
                >
                  {tick}
                </text>
              </g>
            ))}
            {chart.xTicks.map((tick) => (
              <text
                key={`x${tick}`}
                x={chart.x(tick)}
                y={MARGIN.top + chart.innerHeight + 18}
                textAnchor="middle"
                className="fill-muted-foreground"
              >
                {tick}
              </text>
            ))}
            <line
              x1={MARGIN.left}
              x2={MARGIN.left + chart.innerWidth}
              y1={MARGIN.top + chart.innerHeight}
              y2={MARGIN.top + chart.innerHeight}
              className="stroke-muted-foreground/50"
            />
            <text
              x={MARGIN.left + chart.innerWidth}
              y={HEIGHT - 4}
              textAnchor="end"
              className="fill-muted-foreground"
            >
              {t(language, "chartXAxis")}
            </text>
            <text
              x={MARGIN.left - 8}
              y={12}
              textAnchor="end"
              className="fill-muted-foreground"
            >
              °C
            </text>
          </g>

          {/* Ideal temperature and the time it is reached */}
          <line
            x1={MARGIN.left}
            x2={MARGIN.left + chart.innerWidth}
            y1={chart.y(idealTemp)}
            y2={chart.y(idealTemp)}
            className="stroke-primary"
            strokeDasharray="4 4"
          />
          <text
            x={MARGIN.left + chart.innerWidth - 4}
            y={chart.y(idealTemp) - 6}
            textAnchor="end"
            className="fill-primary text-xs font-medium"
          >
            {t(language, "chartIdealLabel")} {idealTemp}°C
          </text>
          {hasFiniteTime && timeToIdeal <= chart.maxTime && (
            <line
              x1={chart.x(timeToIdeal)}
              x2={chart.x(timeToIdeal)}
              y1={MARGIN.top}
              y2={MARGIN.top + chart.innerHeight}
              className="stroke-primary"
              strokeDasharray="4 4"
            />
          )}

          <path d={chart.area} fill={`url(#${gradientId})`} />
          <path
            d={chart.line}
            fill="none"
            className="stroke-sky-500"
            strokeWidth={3}
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {active && (
            <g aria-hidden="true">
              <line
                x1={chart.x(active.time)}
                x2={chart.x(active.time)}
                y1={MARGIN.top}
                y2={MARGIN.top + chart.innerHeight}
                className="stroke-muted-foreground/60"
              />
              <circle
                cx={chart.x(active.time)}
                cy={chart.y(active.temp)}
                r={6}
                className="fill-sky-500 stroke-background"
                strokeWidth={2}
              />
            </g>
          )}
        </svg>
      )}

      {chart && active && (
        <div
          className="pointer-events-none absolute top-2 rounded-lg border bg-card px-3 py-1.5 text-sm shadow-md tabular-nums"
          style={{
            left: Math.min(
              Math.max(chart.x(active.time) - 56, 0),
              Math.max(width - 112, 0),
            ),
          }}
          aria-hidden="true"
        >
          <div className="text-muted-foreground">
            {Math.round(active.time)} {minutes}
          </div>
          <div className="font-semibold text-sky-500">{active.temp}°C</div>
        </div>
      )}
    </div>
  );
});

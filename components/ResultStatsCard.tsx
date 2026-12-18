import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface ResultStatsCardProps {
  label: string;
  value: number | string;
  unit: string;
  valueClassName?: string;
  note?: string;
}

export function ResultStatsCard({
  label,
  value,
  unit,
  valueClassName,
  note,
}: ResultStatsCardProps) {
  return (
    <Card className="h-full">
      <CardHeader className="items-center text-center">
        <CardDescription className="text-xs tracking-wider uppercase sm:text-sm">
          {label}
        </CardDescription>
        <CardTitle
          className={cn(
            "text-4xl font-black tabular-nums sm:text-5xl",
            valueClassName,
          )}
        >
          {value}
          <span className="ml-1 text-base sm:text-xl">{unit}</span>
        </CardTitle>
        {note && <CardDescription>{note}</CardDescription>}
      </CardHeader>
    </Card>
  );
}

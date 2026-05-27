"use client";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface Props {
  title: string;
  value: string;
  change: string;
  description?: string;
  color: string;
}

export default function StatCard({
  title,
  value,
  change,
  description,
  color,
}: Props) {
  const isNegative = change.includes("-");

  return (
    <Card className="stat-card group">
      {/* Bottom Hover Line */}
      <div className={cn("stat-card-accent", color)} />

      <CardContent className="p-3.5 flex flex-col justify-between h-full">
        {/* Top */}
        <div className="flex items-start justify-between mb-2.5">
          {/* Left Content */}
          <div className="flex-1 pr-2">
            <p className="text-sm text-label font-medium">
              {title}
            </p>

            <h3 className="text-xl-plus font-bold leading-none text-primary-dark mt-1">
              {value}
            </h3>
          </div>

          {/* Icon */}
          <div className={cn("w-8 h-8 rounded-lg flex-shrink-0", color)} />
        </div>

        {/* Bottom */}
        <div className="mt-auto">
          <p
            className={cn(
              "text-xs font-semibold flex items-center gap-1 leading-none",
              isNegative ? "text-danger" : "text-success"
            )}
          >
            {isNegative ? "↓" : "↑"} {change}
          </p>

          {description && (
            <p className="text-xs text-label mt-0.5 font-medium">
              {description}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

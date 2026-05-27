"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Props {
  title: string;
  value: string;
  action: string;
  color: string;
  urgent?: boolean;
}

export function ActionCardPresenter({
  title,
  value,
  action,
  color,
  urgent,
}: Props) {
  // Convert bg color to text color (e.g., bg-yellow-100 -> text-yellow-600)
  const textColor = color.replace('bg-', 'text-').replace('-100', '-600');

  return (
    <Card
      className={cn(
        "stat-card group",
        urgent && "border-red-200 bg-red-50"
      )}
    >
      <CardContent className="p-3.5 flex flex-col justify-between h-full">
        <div>
          <h2 className={cn("text-3xl font-bold", textColor)}>
            {value}
          </h2>

          <p className="text-label mt-2 text-sm">
            {title}
          </p>
        </div>

        <Button
          variant="link"
          className="mt-auto p-0 h-auto text-sm font-semibold text-success hover:text-[#00a06a] justify-start cursor-pointer"
        >
          {action}
        </Button>
      </CardContent>
    </Card>
  );
}

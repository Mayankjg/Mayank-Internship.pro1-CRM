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

export default function ActionCard({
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
        "bg-white transition-all hover:-translate-y-1",
        urgent ? "border-red-200 bg-red-50" : "border-[#e2e6f0]"
      )}
    >
      <CardContent className="p-4">
        <h2 className={cn("text-3xl font-bold", textColor)}>
          {value}
        </h2>

        <p className="text-[#7a84a0] mt-2 text-sm">
          {title}
        </p>

        <Button
          variant="link"
          className="mt-3 p-0 h-auto text-sm font-semibold text-[#00b87a] hover:text-[#00a06a]"
        >
          {action}
        </Button>
      </CardContent>
    </Card>
  );
}

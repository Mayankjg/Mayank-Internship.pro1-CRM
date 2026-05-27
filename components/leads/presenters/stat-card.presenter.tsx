"use client";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  Users,
  UserPlus,
  Calendar,
  AlertCircle,
  Flame,
  Monitor,
  Trophy,
  CheckCircle,
} from "lucide-react";

interface Props {
  title: string;
  value: string;
  change: string;
  description?: string;
  color: string;
  icon?: string;
}

const iconMap: Record<string, React.ElementType> = {
  users: Users,
  "user-plus": UserPlus,
  calendar: Calendar,
  "alert-circle": AlertCircle,
  flame: Flame,
  monitor: Monitor,
  trophy: Trophy,
  "check-circle": CheckCircle,
};

// Map bg color to icon color
const iconColorMap: Record<string, string> = {
  "bg-green-100": "text-green-600",
  "bg-blue-100": "text-blue-600",
  "bg-yellow-100": "text-yellow-600",
  "bg-red-100": "text-red-600",
  "bg-orange-100": "text-orange-600",
  "bg-purple-100": "text-purple-600",
  "bg-emerald-100": "text-emerald-600",
  "bg-cyan-100": "text-cyan-600",
};

export function StatCardPresenter({
  title,
  value,
  change,
  description,
  color,
  icon,
}: Props) {
  const isNegative = change.includes("-");
  const IconComponent = icon ? iconMap[icon] : null;
  const iconColor = iconColorMap[color] || "text-gray-600";

  return (
    <Card className="stat-card group">
      {/* Bottom Hover Line */}
      <div className={cn("stat-card-accent", color)} />

      <CardContent className="p-3.5 flex flex-col justify-between h-full">
        {/* Top */}
        <div className="flex items-start justify-between mb-2.5">
          {/* Left Content */}
          <div className="flex-1 pr-2">
            <p className="text-base text-label font-medium">
              {title}
            </p>

            <h3 className="text-xl-plus font-bold leading-none text-primary-dark mt-1">
              {value}
            </h3>
          </div>

          {/* Icon */}
          <div
            className={cn(
              "w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center",
              color
            )}
          >
            {IconComponent && <IconComponent size={18} className={iconColor} />}
          </div>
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

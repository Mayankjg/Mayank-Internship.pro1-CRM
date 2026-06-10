"use client";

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
  showConnector?: boolean;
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

export const themeMap: Record<string, {
  bg: string;
  border: string;
  stroke: string;
  fill: string;
  text: string;
  dot: string;
}> = {
  "bg-green-100": {
    bg: "bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200/80 dark:border-emerald-900/80",
    border: "border-emerald-200/80 dark:border-emerald-900/80",
    stroke: "stroke-emerald-200/80 dark:stroke-emerald-900/80",
    fill: "fill-emerald-50/50 dark:fill-emerald-950/20",
    text: "text-emerald-700 dark:text-emerald-400",
    dot: "bg-emerald-600 dark:bg-emerald-400",
  },
  "bg-blue-100": {
    bg: "bg-blue-50/50 dark:bg-blue-950/20 border-blue-200/80 dark:border-blue-900/80",
    border: "border-blue-200/80 dark:border-blue-900/80",
    stroke: "stroke-blue-200/80 dark:stroke-blue-900/80",
    fill: "fill-blue-50/50 dark:fill-blue-950/20",
    text: "text-blue-700 dark:text-blue-400",
    dot: "bg-blue-600 dark:bg-blue-400",
  },
  "bg-yellow-100": {
    bg: "bg-amber-50/50 dark:bg-amber-950/20 border-amber-200/80 dark:border-amber-900/80",
    border: "border-amber-200/80 dark:border-amber-900/80",
    stroke: "stroke-amber-200/80 dark:stroke-amber-900/80",
    fill: "fill-amber-50/50 dark:fill-amber-950/20",
    text: "text-amber-700 dark:text-amber-400",
    dot: "bg-amber-600 dark:bg-amber-400",
  },
  "bg-red-100": {
    bg: "bg-red-50/50 dark:bg-red-950/20 border-red-200/80 dark:border-red-900/80",
    border: "border-red-200/80 dark:border-red-900/80",
    stroke: "stroke-red-200/80 dark:stroke-red-900/80",
    fill: "fill-red-50/50 dark:fill-red-950/20",
    text: "text-red-700 dark:text-red-400",
    dot: "bg-red-600 dark:bg-red-400",
  },
  "bg-orange-100": {
    bg: "bg-orange-50/50 dark:bg-orange-950/20 border-orange-200/80 dark:border-orange-900/80",
    border: "border-orange-200/80 dark:border-orange-900/80",
    stroke: "stroke-orange-200/80 dark:stroke-orange-900/80",
    fill: "fill-orange-50/50 dark:fill-orange-950/20",
    text: "text-orange-700 dark:text-orange-400",
    dot: "bg-orange-600 dark:bg-orange-400",
  },
  "bg-purple-100": {
    bg: "bg-purple-50/50 dark:bg-purple-950/20 border-purple-200/80 dark:border-purple-900/80",
    border: "border-purple-200/80 dark:border-purple-900/80",
    stroke: "stroke-purple-200/80 dark:stroke-purple-900/80",
    fill: "fill-purple-50/50 dark:fill-purple-950/20",
    text: "text-purple-700 dark:text-purple-400",
    dot: "bg-purple-600 dark:bg-purple-400",
  },
  "bg-emerald-100": {
    bg: "bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200/80 dark:border-emerald-900/80",
    border: "border-emerald-200/80 dark:border-emerald-900/80",
    stroke: "stroke-emerald-200/80 dark:stroke-emerald-900/80",
    fill: "fill-emerald-50/50 dark:fill-emerald-950/20",
    text: "text-emerald-700 dark:text-emerald-400",
    dot: "bg-emerald-600 dark:bg-emerald-400",
  },
  "bg-cyan-100": {
    bg: "bg-cyan-50/50 dark:bg-cyan-950/20 border-cyan-200/80 dark:border-cyan-900/80",
    border: "border-cyan-200/80 dark:border-cyan-900/80",
    stroke: "stroke-cyan-200/80 dark:stroke-cyan-900/80",
    fill: "fill-cyan-50/50 dark:fill-cyan-950/20",
    text: "text-cyan-700 dark:text-cyan-400",
    dot: "bg-cyan-600 dark:bg-cyan-400",
  },
};

export function getCardTheme(color: string) {
  return themeMap[color] || {
    bg: "bg-gray-50/50 dark:bg-gray-950/20 border-gray-200 dark:border-gray-800",
    border: "border-gray-200 dark:border-gray-850",
    stroke: "stroke-gray-200 dark:stroke-gray-850",
    fill: "fill-gray-50/50 dark:fill-gray-950/20",
    text: "text-gray-700 dark:text-gray-400",
    dot: "bg-gray-600 dark:bg-gray-400",
  };
}

export function StatCardPresenter({
  title,
  value,
  change,
  description,
  color,
  icon,
  showConnector = false,
}: Props) {
  const theme = getCardTheme(color);
  const isNegative = change.includes("-");
  const IconComponent = icon ? iconMap[icon] : null;

  return (
    <div className="relative flex h-[100px] w-full min-w-0 group transition-all hover:-translate-y-0.5 duration-200 cursor-pointer select-none">
      {/* Main Body */}
      <div className={cn(
        "h-full flex-1 min-w-0 rounded-l-xl border-l border-t border-b flex flex-col justify-center items-start px-4 py-2.5",
        theme.bg
      )}>
        {/* Title */}
        <span className="text-[13px] font-semibold text-label tracking-tight text-left leading-tight w-full whitespace-normal break-words">
          {title}
        </span>

        {/* Icon and Count Row */}
        <div className="flex items-center gap-2.5 mt-1.5 w-full min-w-0">
          {/* Icon Container */}
          {IconComponent && (
            <div className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
              color
            )}>
              <IconComponent size={20} className={theme.text} />
            </div>
          )}

          {/* Value */}
          <span className={cn("text-2xl font-extrabold tracking-tight truncate", theme.text)}>
            {value}
          </span>
        </div>
      </div>

      {/* Chevron Point */}
      <div className="relative w-10 h-full flex-shrink-0">
        <svg
          viewBox="0 0 40 120"
          preserveAspectRatio="none"
          className="absolute inset-y-0 -left-[1px] w-[41px] h-full"
          style={{ strokeWidth: "1px" }}
        >
          <path
            d="M 0 0 Q 12 0, 32 46 Q 40 60, 32 74 Q 12 120, 0 120"
            vectorEffect="non-scaling-stroke"
            className={cn(theme.fill, theme.stroke)}
          />
        </svg>
      </div>

      {/* Horizontal Connector Line & Status Dot */}
      {showConnector && (
        <div className="absolute left-full top-1/2 -translate-y-1/2 w-6 flex items-center justify-center select-none z-10">
          <div className="relative w-full flex items-center justify-center">
            <div className={cn("w-full border-t-2 border-dashed opacity-50", theme.border.replace(/border-/g, "border-t-"))} />
            <div className={cn("absolute w-2 h-2 rounded-full", theme.dot)} />
          </div>
        </div>
      )}
    </div>
  );
}

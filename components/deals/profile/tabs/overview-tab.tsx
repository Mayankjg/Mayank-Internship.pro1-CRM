import React from "react";
import { Flame, Mail, TrendingUp, Pencil, Phone, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TimelineGroup } from "../types";

interface OverviewTabProps {
  timeline: TimelineGroup[];
}

// Custom lead created icon representing a target/crosshair with dots in the quadrants
const LeadCreatedIcon = (props: React.ComponentProps<"svg">) => (
  <svg width="15" height="15" viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <line x1="7.5" y1="3" x2="7.5" y2="12" />
    <line x1="3" y1="7.5" x2="12" y2="7.5" />
    <circle cx="4.5" cy="4.5" r="1.2" fill="currentColor" stroke="none" />
    <circle cx="10.5" cy="4.5" r="1.2" fill="currentColor" stroke="none" />
    <circle cx="4.5" cy="10.5" r="1.2" fill="currentColor" stroke="none" />
    <circle cx="10.5" cy="10.5" r="1.2" fill="currentColor" stroke="none" />
  </svg>
);

const getEventStyle = (title: string) => {
  const t = title.toLowerCase();
  if (t.includes("hot") || t.includes("warm") || t.includes("cold") || t.includes("priority")) {
    return { icon: Flame, bgClass: "bg-[#FFF0F2]", textClass: "text-[#FF4D6A]" };
  }
  if (t.includes("proposal opened") || t.includes("email")) {
    return { icon: Mail, bgClass: "bg-[#EEF2FF]", textClass: "text-[#6366F1]" };
  }
  if (t.includes("score") || t.includes("probability") || t.includes("trending")) {
    return { icon: TrendingUp, bgClass: "bg-[#EFF6FF]", textClass: "text-[#2563EB]" };
  }
  if (t.includes("note")) {
    return { icon: Pencil, bgClass: "bg-[#FFF7ED]", textClass: "text-[#D97706]" };
  }
  if (t.includes("call")) {
    return { icon: Phone, bgClass: "bg-[#F0FDF4]", textClass: "text-[#16A34A]" };
  }
  if (t.includes("moved to") || t.includes("stage changed")) {
    return { icon: ArrowRight, bgClass: "bg-[#EFF6FF]", textClass: "text-[#2563EB]" };
  }
  return { icon: LeadCreatedIcon, bgClass: "bg-[#F1F5F9]", textClass: "text-[#64748B]" };
};

export function OverviewTab({ timeline }: OverviewTabProps) {
  // Flatten events while preserving date context for sequential spine rendering
  const allEvents = timeline.flatMap((group) => 
    group.events.map((event) => ({
      ...event,
      date: group.date,
    }))
  );

  return (
    <>
      <p className="mb-2.5 text-[13px] font-extrabold uppercase tracking-[0.06em] text-[#9A9BA6]">
        Deal summary
      </p>
      <div className="mb-[24px] rounded-[13px] border-0 bg-gradient-to-br from-[#F4F3FF] to-[#FBF7FF] p-[16px_18px] text-[14.5px] leading-[1.6] text-[#4F4D69] shadow-[0_4px_20px_rgba(91,87,224,0.05)]">
        {timeline[0]?.events[0]?.sub ?? "No summary available."}
      </div>

      <p className="mb-3.5 text-[13px] font-extrabold uppercase tracking-[0.06em] text-[#9A9BA6]">
        Activity timeline
      </p>

      {allEvents.length === 0 ? (
        <div className="py-10 text-center text-sm text-[#A9AAB4]">
          No activity log yet.
        </div>
      ) : (
        <div className="relative flex flex-col gap-[26px] py-1 pl-[4px]">
          {/* Vertical timeline spine line */}
          <div className="absolute left-[22px] top-[18px] bottom-[18px] w-[2px] bg-[#EFEFF4]" />

          {allEvents.map((event, idx) => {
            const { icon: Icon, bgClass, textClass } = getEventStyle(event.title);
            const displayTime = event.time === "Just now" ? "Just now" : event.date ? `${event.date} · ${event.time}` : event.time;

            return (
              <div className="flex items-start gap-[16px] relative" key={idx}>
                <div className={cn(
                  "flex size-[36px] shrink-0 items-center justify-center rounded-full z-10 bg-white",
                  bgClass,
                  textClass
                )}>
                  <Icon className="size-[16px]" />
                </div>
                <div className="flex-1 pt-[5px]">
                  <div className="flex items-baseline gap-[10px]">
                    <span className="text-[15.5px] font-bold text-[#1E293B]">{event.title}</span>
                    <span className="text-[13.5px] font-medium text-[#94A3B8]">{displayTime}</span>
                  </div>
                  <div className="mt-[4px] text-[14.5px] leading-relaxed text-[#64748B]">{event.sub}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
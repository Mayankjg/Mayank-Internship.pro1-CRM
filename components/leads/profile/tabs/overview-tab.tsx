import { Bell, CircleDot, Pencil, Plus, ArrowRight } from "lucide-react";
import type { TimelineGroup } from "../types";

interface OverviewTabProps {
  timeline: TimelineGroup[];
}

const ICON_MAP: Record<string, React.ElementType> = {
  "ti-pencil": Pencil,
  "ti-bell": Bell,
  "ti-arrow-right": ArrowRight,
  "ti-plus": Plus,
};

export function OverviewTab({ timeline }: OverviewTabProps) {
  return (
    <>
      <p className="mb-2 text-xs-plus font-semibold uppercase tracking-[0.07em] text-muted-foreground">
        Lead summary
      </p>
      <div className="mb-[18px] rounded-[10px] bg-muted px-[14px] py-[11px] text-xs-plus leading-[1.7] text-muted-foreground">
        {timeline[0]?.events[0]?.sub ?? "No summary available."}
      </div>

      <p className="mb-2 text-xs-plus font-semibold uppercase tracking-[0.07em] text-muted-foreground">
        Activity timeline
      </p>
      {timeline.map((group) => (
        <div className="mb-[14px]" key={group.date}>
          <div className="mb-[9px] pl-10 text-xs-plus font-semibold uppercase tracking-[0.07em] text-muted-foreground/60">
            {group.date}
          </div>
          {group.events.map((event, idx) => {
            const eventTitle = event.title.toLowerCase();
            const EventIcon =
              eventTitle.includes("note") ? Pencil
              : eventTitle.includes("reminder") ? Bell
              : eventTitle.includes("assigned") ? ArrowRight
              : eventTitle.includes("created") ? Plus
              : CircleDot;

            return (
              <div className="mb-[10px] flex items-start gap-[11px]" key={idx}>
                <div
                  className="flex size-[30px] shrink-0 items-center justify-center rounded-full border border-border"
                  style={{ backgroundColor: event.iconBg, color: event.iconColor }}
                >
                  <EventIcon className="size-4" />
                </div>
                <div className="flex-1 pt-[3px]">
                  <div className="flex items-baseline gap-[7px]">
                    <span className="text-sm font-semibold text-foreground">{event.title}</span>
                    <span className="text-xs-plus text-muted-foreground/60">{event.time}</span>
                  </div>
                  <div className="mt-[2px] text-xs-plus text-muted-foreground">{event.sub}</div>
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </>
  );
}

import type { TimelineGroup } from '../types';

export function ActivityTab({ timeline }: { timeline: TimelineGroup[] }) {
  if (timeline.length === 0) {
    return (
      <div className="py-10 text-center text-sm text-muted-foreground/60">
        No activity log yet.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {timeline.map((group) => (
        <div key={group.date} className="space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {group.date}
          </div>
          {group.events.map((event, idx) => (
            <div key={idx} className="flex gap-3">
              <div
                className="flex size-8 shrink-0 items-center justify-center rounded-full"
                style={{ backgroundColor: event.iconBg }}
              >
                <i className={`${event.icon} text-sm`} style={{ color: event.iconColor }} />
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium text-foreground">{event.title}</div>
                <div className="mt-0.5 text-xs text-muted-foreground">{event.sub}</div>
                <div className="mt-1 text-xs text-muted-foreground/70">{event.time}</div>
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

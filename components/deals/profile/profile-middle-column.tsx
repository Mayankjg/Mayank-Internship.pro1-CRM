"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { OverviewTab } from "./tabs/overview-tab";
import { TasksTab } from "./tabs/tasks-tab";
import { NotesTab } from "./tabs/notes-tab";
import { RemindersTab } from "./tabs/reminders-tab";
import { ActivityTab } from "./tabs/activity-tab";
import type { ActiveTab, Task, TimelineGroup, NoteItem, ReminderItem } from "./types";

interface ProfileKpiBarProps {
  lastContacted: string;
  nextFollowUp: string;
  engagement: string;
  activity: string;
}

export function ProfileKpiBar({ lastContacted, nextFollowUp, engagement, activity }: ProfileKpiBarProps) {
  return (
    <div className="grid grid-cols-4 gap-[9px]">
      {[
        { label: "Last contacted", value: lastContacted },
        { label: "Next follow-up", value: nextFollowUp, className: "text-primary" },
        { label: "Engagement", value: engagement, className: "text-success" },
        { label: "Activity", value: activity, className: "text-amber-500" },
      ].map((item) => (
        <Card className="gap-0 rounded-[11px] border border-border py-0 shadow-none ring-0 bg-white" key={item.label}>
          <CardContent className="p-[10px_12px]">
            <div className="mb-1 text-xs-plus text-muted-foreground">{item.label}</div>
            <div className={cn("text-sm font-semibold", item.className)}>{item.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

interface ProfileTabsPanelProps {
  tabs: ActiveTab[];
  activeTab: ActiveTab;
  localTasks: Task[];
  timeline: TimelineGroup[];
  notes: NoteItem[];
  newNote: string;
  reminders: ReminderItem[];
  onTabChange: (tab: ActiveTab) => void;
  onToggleTask: (taskId: string) => void;
  onAddTask: () => void;
  onNewNoteChange: (val: string) => void;
  onAddNote: () => void;
  onToggleReminder: (reminderId: string) => void;
  onAddReminder: () => void;
}

export function ProfileTabsPanel({
  tabs,
  activeTab,
  localTasks,
  timeline,
  notes,
  newNote,
  reminders,
  onTabChange,
  onToggleTask,
  onAddTask,
  onNewNoteChange,
  onAddNote,
  onToggleReminder,
  onAddReminder,
}: ProfileTabsPanelProps) {
  return (
    <Card className="flex flex-1 flex-col gap-0 overflow-hidden rounded-[14px] border border-border py-0 shadow-none ring-0 bg-white">
      {/* Tab bar */}
      <div className="flex overflow-x-auto border-b border-border px-[18px]">
        {tabs.map((tab) => (
          <Button
            className={cn(
              "h-auto rounded-none border-b-2 bg-transparent px-[13px] pb-[11px] pt-[13px] text-sm font-medium shadow-none hover:bg-transparent",
              tab === activeTab
                ? "border-b-primary font-semibold text-primary"
                : "border-b-transparent text-muted-foreground hover:text-foreground",
            )}
            key={tab}
            onClick={() => onTabChange(tab)}
            size="sm"
            type="button"
            variant="ghost"
          >
            {tab}
          </Button>
        ))}
      </div>

      {/* Tab content */}
      <CardContent className="flex-1 overflow-auto p-[18px_20px]">
        {activeTab === "Overview" ? (
          <OverviewTab timeline={timeline} />
        ) : activeTab === "Tasks" ? (
          <TasksTab tasks={localTasks} onToggle={onToggleTask} onAdd={onAddTask} />
        ) : activeTab === "Notes" ? (
          <NotesTab notes={notes} newNote={newNote} onNewNoteChange={onNewNoteChange} onAdd={onAddNote} />
        ) : activeTab === "Reminders" ? (
          <RemindersTab reminders={reminders} onToggle={onToggleReminder} onAdd={onAddReminder} />
        ) : (
          <ActivityTab timeline={timeline} />
        )}
      </CardContent>
    </Card>
  );
}
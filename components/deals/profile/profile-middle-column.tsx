"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Phone, Calendar, Activity, TrendingUp } from "lucide-react";
import { OverviewTab } from "./tabs/overview-tab";
import { TasksTab } from "./tabs/tasks-tab";
import { NotesTab } from "./tabs/notes-tab";
import { RemindersTab } from "./tabs/reminders-tab";
import { ActivityTab } from "./tabs/activity-tab";
import { OnboardingTab } from "./tabs/onboarding-tab";
import type { ActiveTab, Task, TimelineGroup, NoteItem, ReminderItem } from "./types";

interface ProfileKpiBarProps {
  lastContacted: string;
  nextFollowUp: string;
  engagement: string;
  activity: string;
}

export function ProfileKpiBar({ lastContacted, nextFollowUp, engagement, activity }: ProfileKpiBarProps) {
  const kpis = [
    {
      label: "Last contacted",
      value: lastContacted,
      icon: Phone,
      iconBg: "bg-[#E9F7F0]",
      iconColor: "text-[#16A36A]",
      valColor: "text-[#1A1B25]",
      subtitle: lastContacted === "N/A" ? "No contact logged" : "Discovery call",
    },
    {
      label: "Next follow-up",
      value: nextFollowUp,
      icon: Calendar,
      iconBg: "bg-[#F0EFFE]",
      iconColor: "text-[#5B57E0]",
      valColor: "text-[#1A1B25]",
      subtitle: nextFollowUp === "N/A" ? "No upcoming" : "In 2 days",
    },
    {
      label: "Engagement",
      value: engagement,
      icon: Activity,
      iconBg: "bg-[#FFF1E8]",
      iconColor: "text-[#E07B3A]",
      valColor: "text-[#E07B3A]",
      subtitle: "Opened proposal 3x",
    },
    {
      label: "Activity",
      value: activity,
      icon: TrendingUp,
      iconBg: "bg-[#EAF6FF]",
      iconColor: "text-[#2F7FF0]",
      valColor: "text-[#16A36A]",
      subtitle: "Trending up",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
      {kpis.map((item) => {
        const Icon = item.icon;
        return (
          <Card
            className="gap-0 rounded-[16px] border-0 py-0 shadow-[0_4px_20px_rgba(0,0,0,0.05)] ring-0 bg-white"
            key={item.label}
          >
            <CardContent className="p-[20px_18px] flex flex-col gap-2.5">
              <div className="flex items-center gap-2">
                <div className={cn("w-[30px] h-[30px] rounded-[9px] flex items-center justify-center shrink-0", item.iconBg, item.iconColor)}>
                  <Icon className="size-4" />
                </div>
                <span className="text-[13px] font-bold text-[#8A8B96]">{item.label}</span>
              </div>
              <div className="flex flex-col mt-0.5">
                <span className={cn("text-[22px] font-extrabold tracking-[-0.4px] leading-tight", item.valColor)}>
                  {item.value}
                </span>
                <span className="text-[12.5px] font-semibold text-[#A9AAB4] mt-[4px]">{item.subtitle}</span>
              </div>
            </CardContent>
          </Card>
        );
      })}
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
  onToggleTask?: (taskId: string) => void;
  onAddTask?: (task: { name: string; due: string }) => void;
  onNewNoteChange: (val: string) => void;
  onAddNote?: () => void;
  onToggleReminder?: (reminderId: string) => void;
  onAddReminder?: () => void;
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
    <Card className="flex flex-1 flex-col gap-0 overflow-hidden bg-white border-0 rounded-[16px] shadow-[0_4px_20px_rgba(0,0,0,0.05)] ring-0 py-0">
      <div className="flex overflow-x-auto gap-[4px] p-[6px_8px] border-b border-[#EFEFF4]">
        {tabs.map((tab) => (
          <Button
            className={cn(
              "h-[40px] px-[16px] border-none shadow-none text-[14.5px] font-bold rounded-[10px] flex items-center transition-all",
              tab === activeTab
                ? "bg-[#5B57E0] text-white hover:bg-[#5B57E0] hover:text-white"
                : "bg-transparent text-[#8A8B96] hover:text-[#1A1B25] hover:bg-black/5",
            )}
            key={tab}
            onClick={() => onTabChange(tab)}
            size="sm"
            type="button"
            variant="ghost"
          >
            {tab}
            {tab === "Notes" && (
              <span className={cn(
                "ml-1.5 text-[12px] font-bold px-[7px] py-[1.5px] rounded-[7px] transition-all",
                activeTab === "Notes" ? "bg-white/25 text-white" : "bg-[#F0EFFE] text-[#5B57E0]"
              )}>
                {notes.length}
              </span>
            )}
            {tab === "Tasks" && (
              <span className={cn(
                "ml-1.5 text-[12px] font-bold px-[7px] py-[1.5px] rounded-[7px] transition-all",
                activeTab === "Tasks" ? "bg-white/25 text-white" : "bg-[#F0EFFE] text-[#5B57E0]"
              )}>
                {localTasks.filter(t => !t.done).length}
              </span>
            )}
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
        ) : activeTab === "Activity Log" ? (
          <ActivityTab timeline={timeline} />
        ) : (
          <OnboardingTab />
        )}
      </CardContent>
    </Card>
  );
}
"use client";

import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChevronDown } from "lucide-react";
import { AddTagContent } from "./dialogs";
import type { LeadInfo, Priority } from "./types";
import {
  LEAD_STAGE_OPTIONS,
  LEAD_PRIORITY_OPTIONS,
  LEAD_SOURCE_OPTIONS,
} from "@/types/lead/lead.constants";

interface ProfileHeroProps {
  lead: LeadInfo;
  teamMembers?: { id: string; name: string }[];
  onStageChange?: (stage: string) => void;
  onPriorityChange?: (priority: Priority) => void;
  onWebsiteClick?: () => void;
  onSourceChange?: (source: string) => void;
  onAssigneeChange?: (assigneeId: string | null) => void;
  onAddTag?: (tagId: string, tagName: string) => void;
}

interface HeadingSelectProps {
  label: string;
  value: string;
  placeholder?: string;
  options: { value: string; label: string }[];
  tone?: "blue" | "amber" | "gray" | "purple";
  onValueChange?: (value: string) => void;
}

function normalizeStage(stage: string) {
  return stage.toLowerCase().replace(/\s+/g, "_");
}

function HeadingSelect({
  label,
  value,
  placeholder,
  options,
  tone = "blue",
  onValueChange,
}: HeadingSelectProps) {
  const toneClass = {
    blue: "bg-blue-50 text-blue-700 border-blue-100",
    amber: "bg-amber-50 text-amber-700 border-amber-100",
    gray: "bg-gray-50 text-gray-700 border-gray-200",
    purple: "bg-violet-50 text-violet-700 border-violet-100",
  }[tone];

  return (
    <div className="flex items-center gap-1.5">
      <span className="text-xs font-semibold text-muted-foreground">{label}:</span>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger
          className={`h-8 min-w-[76px] rounded-md px-3 text-xs font-semibold shadow-sm ${toneClass}`}
          size="sm"
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export function ProfileHero({
  lead,
  teamMembers = [],
  onStageChange,
  onPriorityChange,
  onWebsiteClick,
  onSourceChange,
  onAssigneeChange,
  onAddTag,
}: ProfileHeroProps) {
  const [tagPickerOpen, setTagPickerOpen] = useState(false);
  const [tagFormOpen, setTagFormOpen] = useState(false);
  const stageValue = normalizeStage(lead.stage || "qualified");
  const sourceValue = LEAD_SOURCE_OPTIONS.some((option) => option.value === lead.source)
    ? lead.source
    : "Unknown";
  const assigneeValue = lead.assignedToId || "unassigned";
  const assigneeOptions = [
    { value: "unassigned", label: "Unassigned" },
    ...teamMembers.map((member) => ({ value: member.id, label: member.name })),
  ];

  return (
    <Card className="mb-4 gap-0 rounded-[16px] border border-border py-0 shadow-none ring-0">
      <CardContent className="flex flex-wrap items-start gap-4 p-[18px_22px]">
        <Avatar className="size-[54px] shrink-0" size="lg">
          <AvatarFallback className="bg-primary/10 text-2xl font-semibold text-primary">
            {lead.initials}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-[200px] flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-2xl font-semibold text-primary-dark">{lead.name}</span>
            {/* <Badge variant="emerald">{lead.status}</Badge> */}
          </div>
          <div className="mt-[3px] text-sm text-muted-foreground">{lead.company}</div>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
            <HeadingSelect
              label="Stage"
              value={stageValue}
              options={LEAD_STAGE_OPTIONS as any}
              tone="blue"
              onValueChange={onStageChange}
            />
            <HeadingSelect
              label="Priority"
              value={lead.priority || "Warm"}
              options={LEAD_PRIORITY_OPTIONS as any}
              tone="amber"
              onValueChange={(value) => onPriorityChange?.(value as Priority)}
            />
            {/* <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-muted-foreground">Website:</span>
              <button
                className="flex h-8 min-w-[76px] items-center justify-between gap-2 rounded-md border border-gray-200 bg-gray-50 px-3 text-xs font-semibold text-gray-700 shadow-sm transition-colors hover:bg-muted/50"
                type="button"
                onClick={onWebsiteClick}
              >
                <span className="truncate">{lead.website || "N/A"}</span>
                <ChevronDown className="size-3.5 shrink-0 opacity-70" />
              </button>
            </div> */}
            {/* <HeadingSelect
              label="Source"
              value={sourceValue}
              options={
                LEAD_SOURCE_OPTIONS.some((option) => option.value === lead.source)
                  ? (LEAD_SOURCE_OPTIONS as any)
                  : [{ value: lead.source, label: lead.source }, ...(LEAD_SOURCE_OPTIONS as any)]
              }
              tone="blue"
              onValueChange={onSourceChange}
            /> */}
            <HeadingSelect
              label="Assign To"
              value={assigneeValue}
              options={assigneeOptions}
              tone="purple"
              onValueChange={(value) => onAssigneeChange?.(value === "unassigned" ? null : value)}
            />
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-muted-foreground">Tags:</span>
              <Popover open={tagPickerOpen} onOpenChange={setTagPickerOpen}>
                <PopoverTrigger asChild>
                   <button
                    className="flex h-8 min-w-[104px] items-center justify-between gap-2 rounded-md border px-3 text-xs font-semibold shadow-sm transition-colors hover:opacity-80"
                    type="button"
                    style={
                      lead.tags.length > 0
                        ? {
                            borderColor: lead.tags[0].color,
                            color: lead.tags[0].color,
                            backgroundColor: lead.tags[0].color + '1A',
                          }
                        : {
                            borderColor: '#e5e7eb',
                            color: '#374151',
                            backgroundColor: '#f9fafb',
                          }
                    }
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      {lead.tags.length > 0 && (
                        <span
                          className="inline-block size-2 rounded-full shrink-0"
                          style={{ backgroundColor: lead.tags[0].color }}
                        />
                      )}
                      {lead.tags.length === 0
                        ? 'Select tags'
                        : lead.tags.length === 1
                        ? lead.tags[0].name
                        : `${lead.tags[0].name} +${lead.tags.length - 1}`}
                    </span>
                    <ChevronDown className="size-3.5 shrink-0 opacity-70" />
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-80 p-0" align="start" side="bottom">
                  <AddTagContent
                    isFormOpen={tagFormOpen}
                    onFormOpenChange={setTagFormOpen}
                    onAdd={(tagId, tagName) => {
                      onAddTag?.(tagId, tagName);
                      setTagPickerOpen(false);
                      setTagFormOpen(false);
                    }}
                    onPopoverClose={() => setTagPickerOpen(false)}
                    renderFormOnly={false}
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </div>

        <div className="shrink-0 rounded-[12px] border border-border bg-muted p-[12px_18px] text-center">
          <div className="text-[28px] font-semibold leading-none text-primary-dark">{lead.score}</div>
          <div className="mt-[2px] text-xs-minus text-muted-foreground">Lead score</div>
          <Badge className="mt-[6px]" variant="active">{lead.scoreLabel}</Badge>
          <div className="mx-auto mt-2 h-[4px] w-[78px] overflow-hidden rounded-full bg-border">
            <div className="h-full rounded-full bg-primary" style={{ width: `${lead.score}%` }} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

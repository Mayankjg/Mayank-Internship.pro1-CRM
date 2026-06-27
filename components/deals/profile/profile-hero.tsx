"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AddTagContent } from "./dialogs";
import type { DealInfo, Priority } from "./types";
import type { DealStage } from "@/types";
import { DEAL_STAGES, DEAL_STAGE_LABELS } from "@/types";

interface HeadingSelectProps {
  label: string;
  value: string;
  placeholder?: string;
  options: { value: string; label: string }[];
  tone?: "blue" | "amber" | "gray" | "purple";
  onValueChange?: (value: string) => void;
}

function HeadingSelect({
  label,
  value,
  placeholder,
  options,
  tone = "blue",
  onValueChange,
}: HeadingSelectProps) {
  const displayValue = options.find((option) => option.value === value)?.label ?? value ?? placeholder;

  return (
    <div className="flex flex-col gap-[5px]">
      <span className="text-[12px] font-bold tracking-[0.5px] text-[#9A9BA6] uppercase">
        {label}
      </span>
      {onValueChange ? (
        <div className="relative">
          <Select value={value} onValueChange={onValueChange}>
            <SelectTrigger
              className="appearance-none h-[38px] min-w-[80px] rounded-[10px] border border-[#E2E3EC] bg-[#F4F4F8] px-[14px] pr-[34px] text-[14px] font-bold text-[#43444F] cursor-pointer shadow-none focus:ring-0 [&>svg]:hidden"
              style={label === "Stage" ? { color: "#5B57E0" } : {}}
            >
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent className="bg-white border border-[#E8E9F0] rounded-[10px]">
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value} className="text-[14px] font-medium text-[#43444F]">
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={label === "Stage" ? "#5B57E0" : "#9A9BA6"} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="absolute right-[11px] top-[12px] pointer-events-none">
            <path d="M6 9l6 6 6-6"></path>
          </svg>
        </div>
      ) : (
        <div className="flex items-center h-[38px] min-w-[80px] rounded-[10px] border border-[#E2E3EC] bg-[#F4F4F8] px-[14px] text-[14px] font-bold text-[#43444F]">
          {displayValue}
        </div>
      )}
    </div>
  );
}

interface ProfileHeroProps {
  lead: DealInfo;
  teamMembers?: { id: string; name: string }[];
  onStageChange?: (stage: DealStage) => void;
  onPriorityChange?: (priority: Priority) => void;
  onWebsiteClick?: () => void;
  onSourceChange?: (source: string) => void;
  onAssigneeChange?: (assigneeId: string | null) => void;
  onAddTag?: (tagId: string, tagName: string) => void;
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

  const stageValue = lead.status.toLowerCase();
  const assigneeValue = lead.assignedToId || "unassigned";
  const assigneeOptions = [
    { value: "unassigned", label: "Unassigned" },
    ...teamMembers.map((member) => ({ value: member.id, label: member.name })),
  ];

  const stageOptions = DEAL_STAGES.map((s) => ({
    value: s,
    label: DEAL_STAGE_LABELS[s],
  }));

  const priorityOptions = [
    { value: "Cold", label: "Cold" },
    { value: "Warm", label: "Warm" },
    { value: "Hot", label: "Hot" },
  ];

  const sourceOptions = [
    { value: "Database", label: "Database" },
    { value: "Manual", label: "Manual" },
    { value: "Import", label: "Import" },
  ];

  // Reconstruct exact dynamic badge colors based on priorities specified in the design spec
  const priorityStyleMap: Record<string, { bg: string; text: string }> = {
    cold: { bg: "#EAF3FF", text: "#2F7FF0" },
    warm: { bg: "#FFF3E9", text: "#E07B3A" },
    hot: { bg: "#FFEEF1", text: "#F43F5E" },
  };
  const currentPriority = (lead.priority || "Warm").toLowerCase();
  const activePriorityStyle = priorityStyleMap[currentPriority] || priorityStyleMap.warm;

  // Render initials string cleanly inside the profile badge element
  const avatarInitials = lead.initials || lead.name?.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() || "??";

  const getAssigneeInitials = (name: string | null | undefined): string => {
    if (!name || name === "Unassigned") return "??";
    return name.trim().split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
  };
  const assigneeInitials = getAssigneeInitials(lead.assignee);

  // Recompute radial progress calculations exactly matching the SVG gauge implementation
  const scoreNumber = lead.probability || 0;
  const scoreOffset = 214 * (1 - scoreNumber / 100);

  return (
    <Card className="bg-white border-0 rounded-[18px] p-[24px_26px] mb-[18px] shadow-[0_4px_20px_rgba(0,0,0,0.05)] ring-0">
      <CardContent className="p-0 flex items-start gap-[20px]">
        {/* Left Side: Avatar Container */}
        <div className="w-[70px] h-[70px] rounded-[18px] bg-gradient-to-br from-[#6C63FF] to-[#A98BFF] text-white font-extrabold text-[24px] flex items-center justify-center shrink-0 shadow-[0_8px_20px_rgba(108,99,255,0.3)]">
          {avatarInitials}
        </div>

        {/* Center: Profile Fields Grid layout columns */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-[11px]">
            <h1 className="m-0 text-[28px] font-extrabold tracking-[-0.5px] text-[#1A1B25]">
              {lead.name}
            </h1>
            <span 
              className="px-[12px] py-[5px] rounded-[8px] text-[13px] font-bold"
              style={{ backgroundColor: activePriorityStyle.bg, color: activePriorityStyle.text }}
            >
              {lead.priority || "Warm"} lead
            </span>
          </div>
          
          <div className="text-[15px] text-[#71727F] font-semibold mt-[4px]">
            {lead.company}
          </div>
          
          {/* Form Fields Control Row wrapper area */}
          <div className="flex flex-wrap items-center gap-[18px] mt-[18px]">
            <HeadingSelect
              label="Stage"
              value={stageValue}
              options={stageOptions}
              tone="blue"
              onValueChange={onStageChange ? (val) => onStageChange(val as DealStage) : undefined}
            />
            <HeadingSelect
              label="Status"
              value={lead.dealStatus || "N/A"}
              options={[]}
              tone="gray"
            />
            <HeadingSelect
              label="Priority"
              value={lead.priority || "Warm"}
              options={priorityOptions}
              tone="amber"
              onValueChange={onPriorityChange ? (value) => onPriorityChange(value as Priority) : undefined}
            />
            
            <div className="flex flex-col gap-[5px]">
              <span className="text-[12px] font-bold tracking-[0.5px] text-[#9A9BA6] uppercase">
                Website
              </span>
              <button
                className="flex h-[38px] min-w-[80px] items-center justify-between gap-2 rounded-[10px] border border-[#E2E3EC] bg-[#F4F4F8] px-[14px] text-[14px] font-bold text-[#43444F] transition-colors hover:bg-muted/50"
                type="button"
                onClick={onWebsiteClick}
              >
                <span className="truncate">{lead.website || "N/A"}</span>
                <ChevronDown className="w-[14px] h-[14px] stroke-[#43444F] stroke-[2.4] shrink-0 opacity-70" />
              </button>
            </div>

            <HeadingSelect
              label="Source"
              value={lead.source || "Database"}
              options={sourceOptions}
              tone="blue"
              onValueChange={onSourceChange}
            />
            
            <div className="flex flex-col gap-[5px]">
              <span className="text-[12px] font-bold tracking-[0.5px] text-[#9A9BA6] uppercase">
                Assign To
              </span>
              <div className="relative">
                <Select value={assigneeValue} onValueChange={onAssigneeChange ? (value) => onAssigneeChange(value === "unassigned" ? null : value) : undefined}>
                  <SelectTrigger className="appearance-none h-[38px] min-w-[120px] rounded-[10px] border border-[#E2E3EC] bg-[#F4F4F8] px-[14px] pr-[34px] text-[14px] font-bold text-[#43444F] cursor-pointer shadow-none focus:ring-0 [&>svg]:hidden">
                    <div className="flex items-center gap-[8px]">
                      <div className="w-[20px] h-[20px] rounded-[6px] bg-gradient-to-br from-[#FFB36B] to-[#F97362] text-white text-[9px] font-bold flex items-center justify-center">
                        {assigneeInitials}
                      </div>
                      <SelectValue placeholder="Unassigned" />
                    </div>
                  </SelectTrigger>
                  <SelectContent className="bg-white border border-[#E8E9F0] rounded-[10px]">
                    {assigneeOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value} className="text-[14px] font-medium text-[#43444F]">
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9A9BA6" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="absolute right-[11px] top-[11px] pointer-events-none">
                  <path d="M6 9l6 6 6-6"></path>
                </svg>
              </div>
            </div>



            <div className="flex flex-col gap-[5px]">
              <span className="text-[12px] font-bold tracking-[0.5px] text-[#9A9BA6] uppercase">
                Tags
              </span>
              <Popover open={tagPickerOpen} onOpenChange={setTagPickerOpen}>
                <PopoverTrigger asChild>
                  <button
                    className="flex h-[38px] min-w-[110px] items-center justify-between gap-2 rounded-[10px] border px-[14px] text-[14px] font-bold shadow-none transition-colors hover:opacity-80"
                    type="button"
                    style={
                      lead.tags.length > 0
                        ? {
                            borderColor: lead.tags[0].color,
                            color: lead.tags[0].color,
                            backgroundColor: lead.tags[0].color + '1A',
                          }
                        : {
                            borderColor: '#E2E3EC',
                            color: '#43444F',
                            backgroundColor: '#F4F4F8',
                          }
                    }
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      {lead.tags.length > 0 && (
                        <span
                          className="inline-block w-[8px] h-[8px] rounded-full shrink-0"
                          style={{ backgroundColor: lead.tags[0].color }}
                        />
                      )}
                      {lead.tags.length === 0
                        ? 'Select tags'
                        : lead.tags.length === 1
                        ? lead.tags[0].name
                        : `${lead.tags[0].name} +${lead.tags.length - 1}`}
                    </span>
                    <ChevronDown className="w-[14px] h-[14px] stroke-currentColor stroke-[2.4] shrink-0 opacity-70" />
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-80 p-0 bg-white border border-[#E8E9F0] rounded-[12px]" align="start" side="bottom">
                  {tagPickerOpen && (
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
                  )}
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </div>

        {/* Right Side: Probability Gauge Widget Area */}
        <div className="shrink-0 w-[160px] bg-[#FAFAFE] border border-[#EDEDF6] rounded-[16px] p-[18px] flex flex-col items-center gap-[6px]">
          <span className="text-[12px] font-bold tracking-[0.5px] text-[#9A9BA6] uppercase">
            Probability
          </span>
          <div className="relative w-[84px] h-[84px]">
            <svg width="84" height="84" viewBox="0 0 84 84">
              <circle cx="42" cy="42" r="34" fill="none" stroke="#ECECF4" strokeWidth="9"></circle>
              <circle
                cx="42"
                cy="42"
                r="34"
                fill="none"
                stroke="url(#scoreGradHero)"
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray="214"
                strokeDashoffset={scoreOffset}
                transform="rotate(-90 42 42)"
                style={{ transition: 'stroke-dashoffset 1.1s cubic-bezier(.4,0,.2,1)' }}
              ></circle>
              <defs>
                <linearGradient id="scoreGradHero" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#6C63FF"></stop>
                  <stop offset="1" stopColor="#16A36A"></stop>
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[26px] font-extrabold leading-none text-[#1A1B25]">{scoreNumber}%</span>
              <span className="text-[11px] font-bold text-[#16A36A] tracking-[0.3px]">
                {lead.scoreLabel || "HIGH"}
              </span>
            </div>
          </div>
          <span className="text-[12px] text-[#8A8B96] font-semibold text-center">
            Confidence interval
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
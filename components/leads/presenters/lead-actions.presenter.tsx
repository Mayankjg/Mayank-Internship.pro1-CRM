"use client";

import {
  UserPlus,
  Tag,
  RefreshCw,
  Calendar,
  Settings,
  MoreHorizontal,
} from "lucide-react";

export interface LeadActionsPresenterProps {
  onAssignClick?: () => void;
  onAddTagClick?: () => void;
  onChangeStageClick?: () => void;
  onSetFollowUpClick?: () => void;
  onAddToAutomationClick?: () => void;
  onMoreClick?: () => void;
  onAddLeadClick?: () => void;
}

export function LeadActionsPresenter({
  onAssignClick,
  onAddTagClick,
  onChangeStageClick,
  onSetFollowUpClick,
  onAddToAutomationClick,
  onMoreClick,
  onAddLeadClick,
}: LeadActionsPresenterProps) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={onAssignClick}
          className="h-9 px-4 rounded-lg border border-[#e2e6f0] bg-white text-sm hover:bg-[#f4f6fb] transition-all duration-150 flex items-center gap-2 cursor-pointer"
        >
          <UserPlus size={16} /> Assign
        </button>
        <button
          onClick={onAddTagClick}
          className="h-9 px-4 rounded-lg border border-[#e2e6f0] bg-white text-sm hover:bg-[#f4f6fb] transition-all duration-150 flex items-center gap-2 cursor-pointer"
        >
          <Tag size={16} /> Add Tag
        </button>
        <button
          onClick={onChangeStageClick}
          className="h-9 px-4 rounded-lg border border-[#e2e6f0] bg-white text-sm hover:bg-[#f4f6fb] transition-all duration-150 flex items-center gap-2 cursor-pointer"
        >
          <RefreshCw size={16} /> Change Stage
        </button>
        <button
          onClick={onSetFollowUpClick}
          className="h-9 px-4 rounded-lg border border-[#e2e6f0] bg-white text-sm hover:bg-[#f4f6fb] transition-all duration-150 flex items-center gap-2 cursor-pointer"
        >
          <Calendar size={16} /> Set Follow-Up
        </button>
        <button
          onClick={onAddToAutomationClick}
          className="h-9 px-4 rounded-lg border border-[#e2e6f0] bg-white text-sm hover:bg-[#f4f6fb] transition-all duration-150 flex items-center gap-2 cursor-pointer"
        >
          <Settings size={16} /> Add to Automation
        </button>
        <button
          onClick={onMoreClick}
          className="h-9 px-4 rounded-lg border border-[#e2e6f0] bg-white text-sm hover:bg-[#f4f6fb] transition-all duration-150 flex items-center gap-2 cursor-pointer"
        >
          <MoreHorizontal size={16} /> More
        </button>
      </div>

      <button
        onClick={onAddLeadClick}
        className="h-10 px-5 rounded-xl bg-[#00b87a] text-white font-semibold shadow-sm hover:shadow-md transition-all duration-150 cursor-pointer"
      >
        Add Lead
      </button>
    </div>
  );
}

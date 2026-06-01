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
  hasSelectedLeads?: boolean;
  onAssignClick?: () => void;
  onAddTagClick?: () => void;
  onChangeStageClick?: () => void;
  onSetFollowUpClick?: () => void;
  onAddToAutomationClick?: () => void;
  onMoreClick?: () => void;
}

export function LeadActionsPresenter({
  hasSelectedLeads = false,
  onAssignClick,
  onAddTagClick,
  onChangeStageClick,
  onSetFollowUpClick,
  onAddToAutomationClick,
  onMoreClick,
}: LeadActionsPresenterProps) {
  // Don't render anything if no leads are selected
  if (!hasSelectedLeads) {
    return null;
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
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
  );
}

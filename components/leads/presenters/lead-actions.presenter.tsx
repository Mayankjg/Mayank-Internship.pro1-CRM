"use client";

import {
  UserPlus,
  ArrowRightLeft,
  Tag,
  RefreshCw,
  Calendar,
  Ban,
} from "lucide-react";

export interface LeadActionsPresenterProps {
  hasSelectedLeads?: boolean;
  onAssignClick?: () => void;
  onTransferClick?: () => void;
  onAddTagClick?: () => void;
  onChangeStageClick?: () => void;
  onSetFollowUpClick?: () => void;
  onVoidClick?: () => void;
}

export function LeadActionsPresenter({
  hasSelectedLeads = false,
  onAssignClick,
  onTransferClick,
  onAddTagClick,
  onChangeStageClick,
  onSetFollowUpClick,
  onVoidClick,
}: LeadActionsPresenterProps) {
  const actions = [
    onAssignClick,
    onTransferClick,
    onAddTagClick,
    onChangeStageClick,
    onSetFollowUpClick,
    onVoidClick,
  ];

  if (!hasSelectedLeads || actions.every((action) => !action)) {
    return null;
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {onAssignClick && (
      <button
        onClick={onAssignClick}
        className="h-9 px-4 rounded-lg border border-[#e2e6f0] bg-white text-sm hover:bg-[#f4f6fb] transition-all duration-150 flex items-center gap-2 cursor-pointer"
      >
        <UserPlus size={16} /> Assign
      </button>
      )}
      {onTransferClick && (
      <button
        onClick={onTransferClick}
        className="h-9 px-4 rounded-lg border border-[#e2e6f0] bg-white text-sm hover:bg-[#f4f6fb] transition-all duration-150 flex items-center gap-2 cursor-pointer"
      >
        <ArrowRightLeft size={16} /> Transfer
      </button>
      )}
      {onAddTagClick && (
      <button
        onClick={onAddTagClick}
        className="h-9 px-4 rounded-lg border border-[#e2e6f0] bg-white text-sm hover:bg-[#f4f6fb] transition-all duration-150 flex items-center gap-2 cursor-pointer"
      >
        <Tag size={16} /> Add Tag
      </button>
      )}
      {onChangeStageClick && (
      <button
        onClick={onChangeStageClick}
        className="h-9 px-4 rounded-lg border border-[#e2e6f0] bg-white text-sm hover:bg-[#f4f6fb] transition-all duration-150 flex items-center gap-2 cursor-pointer"
      >
        <RefreshCw size={16} /> Change Stage
      </button>
      )}
      {onSetFollowUpClick && (
      <button
        onClick={onSetFollowUpClick}
        className="h-9 px-4 rounded-lg border border-[#e2e6f0] bg-white text-sm hover:bg-[#f4f6fb] transition-all duration-150 flex items-center gap-2 cursor-pointer"
      >
        <Calendar size={16} /> Set Follow-Up
      </button>
      )}
      {onVoidClick && (
      <button
        onClick={onVoidClick}
        className="h-9 px-4 rounded-lg border border-[#e2e6f0] bg-white text-sm hover:bg-[#f4f6fb] transition-all duration-150 flex items-center gap-2 cursor-pointer"
      >
        <Ban size={16} /> Void
      </button>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { Check, ChevronDown, User } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export interface TeamMember {
  id: string;
  name: string;
}

export interface LeadAssignDropdownPresenterProps {
  currentAssignee: string | null;
  currentAssigneeName: string | null;
  teamMembers: TeamMember[];
  onAssign: (memberId: string | null) => void;
  isLoading?: boolean;
  avatarColor: string;
  initials: string;
}

export function LeadAssignDropdownPresenter({
  currentAssignee,
  currentAssigneeName,
  teamMembers,
  onAssign,
  isLoading = false,
  avatarColor,
  initials,
}: LeadAssignDropdownPresenterProps) {
  const [open, setOpen] = useState(false);

  const handleSelect = (memberId: string | null) => {
    onAssign(memberId);
    setOpen(false);
  };

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <button
          className="flex items-center gap-2 hover:bg-gray-50 rounded px-2 py-1.5 transition-colors group border border-gray-200 hover:border-gray-300 cursor-pointer w-[140px]"
          disabled={isLoading}
        >
          <div
            className={cn(
              "w-7 h-7 min-w-7 min-h-7 rounded-full text-white text-xs-minus font-bold flex items-center justify-center leading-none shrink-0 overflow-hidden",
              avatarColor
            )}
          >
            {initials}
          </div>
          <span className="text-xs-plus font-medium text-foreground">
            {currentAssigneeName || "Assign Member"}
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-muted-foreground transition-opacity" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-48">

        {/* Team members */}
        {teamMembers.map((member, index) => {
          const memberInitials = member.name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2);
          
          const isSelected = currentAssignee === member.id;

          // Soft avatar colors matching the lead row avatars
          const memberAvatarColors = [
            "bg-[#4ade80]",  // Soft green
            "bg-[#60a5fa]",  // Soft blue
            "bg-[#a78bfa]",  // Soft purple
            "bg-[#fb923c]",  // Soft orange
            "bg-[#f472b6]",  // Soft pink
            "bg-[#22d3ee]",  // Soft cyan
          ];
          const memberAvatarColor = memberAvatarColors[index % memberAvatarColors.length];

          return (
            <DropdownMenuItem
              key={member.id}
              onClick={() => handleSelect(member.id)}
              className="flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <div className={`w-6 h-6 rounded-full text-white text-xs font-bold flex items-center justify-center ${memberAvatarColor}`}>
                  {memberInitials}
                </div>
                <span className="text-sm">{member.name}</span>
              </div>
              {isSelected && <Check className="w-4 h-4 text-primary" />}
            </DropdownMenuItem>
          );
        })}

        {teamMembers.length === 0 && (
          <div className="px-2 py-3 text-xs text-muted-foreground text-center">
            No team members available
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

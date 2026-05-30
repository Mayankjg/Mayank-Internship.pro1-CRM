"use client";

import { useState } from "react";
import { RefreshCw, Check } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const STAGES = [
  { value: "new", label: "New", variant: "green" as const },
  { value: "contacted", label: "Contacted", variant: "blue" as const },
  { value: "qualified", label: "Qualified", variant: "purple" as const },
  { value: "proposal", label: "Proposal", variant: "orange" as const },
  { value: "negotiation", label: "Negotiation", variant: "yellow" as const },
  { value: "won", label: "Won", variant: "green" as const },
  { value: "lost", label: "Lost", variant: "red" as const },
];

export interface BulkStageDialogPresenterProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  selectedCount: number;
  onChangeStage: (stage: string) => void;
  isChanging?: boolean;
}

export function BulkStageDialogPresenter({
  isOpen,
  onOpenChange,
  selectedCount,
  onChangeStage,
  isChanging = false,
}: BulkStageDialogPresenterProps) {
  const [selectedStage, setSelectedStage] = useState<string>("");

  const handleChange = () => {
    if (!selectedStage) return;
    onChangeStage(selectedStage);
    setSelectedStage("");
  };

  const handleCancel = () => {
    setSelectedStage("");
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <RefreshCw className="w-5 h-5" />
            Change Stage
          </DialogTitle>
          <DialogDescription>
            Change stage for {selectedCount} selected lead{selectedCount !== 1 ? "s" : ""}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2 py-4">
          {STAGES.map((stage) => {
            const isSelected = selectedStage === stage.value;

            return (
              <button
                key={stage.value}
                onClick={() => setSelectedStage(stage.value)}
                className={cn(
                  "w-full flex items-center justify-between p-3 rounded-lg border transition-colors",
                  isSelected
                    ? "border-primary bg-primary/5"
                    : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                )}
              >
                <div className="flex items-center gap-3">
                  <Badge variant={stage.variant}>{stage.label}</Badge>
                </div>
                {isSelected && <Check className="w-5 h-5 text-primary" />}
              </button>
            );
          })}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
            disabled={isChanging}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleChange}
            disabled={isChanging || !selectedStage}
          >
            {isChanging ? "Changing..." : "Change Stage"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

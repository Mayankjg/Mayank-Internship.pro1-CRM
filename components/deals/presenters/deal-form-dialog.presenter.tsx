"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import type { Deal } from "@/types/deal";

interface DealFormDialogPresenterProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  deal: Deal | null;
  formTitle: string;
  onFormTitleChange: (val: string) => void;
  formAmount: number;
  onFormAmountChange: (val: number) => void;
  formContact: string;
  onFormContactChange: (val: string) => void;
  formActivity: string;
  onFormActivityChange: (val: string) => void;
  formStage: string;
  onFormStageChange: (val: string) => void;
  stages: { id: string; name: string }[];
  contacts: { id: string; name: string }[];
  onSubmit: (e: React.FormEvent) => void;
  isSubmitting?: boolean;
}

export function DealFormDialogPresenter({
  isOpen,
  onOpenChange,
  deal,
  formTitle,
  onFormTitleChange,
  formAmount,
  onFormAmountChange,
  formContact,
  onFormContactChange,
  formActivity,
  onFormActivityChange,
  formStage,
  onFormStageChange,
  stages,
  contacts,
  onSubmit,
  isSubmitting = false,
}: DealFormDialogPresenterProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white border border-gray-200 p-6 rounded-2xl sm:max-w-2xl w-full shadow-lg">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-xl font-bold text-gray-900">
            {deal ? "Edit Deal" : "New Deal"}
          </DialogTitle>
          <DialogDescription className="text-gray-500 text-sm">
            {deal
              ? "Modify the deal parameters below. Click save to store updates."
              : "Fill out the deal details to add a new deal to your pipeline."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          {/* Title Field */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Deal Title
            </label>
            <Input
              required
              value={formTitle}
              onChange={(e) => onFormTitleChange(e.target.value)}
              placeholder="e.g. Deal 5"
              className="h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
              disabled={isSubmitting}
            />
          </div>

          {/* Amount Field */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Amount (INR)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-semibold">
                ₹
              </span>
              <Input
                required
                type="number"
                min={1}
                value={formAmount || ""}
                onChange={(e) => onFormAmountChange(Number(e.target.value))}
                placeholder="e.g. 70000"
                className="pl-7 h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
                disabled={isSubmitting}
              />
            </div>
          </div>

          {/* Contact Field */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Contact
            </label>
            <Select
              value={formContact || "none"}
              onValueChange={onFormContactChange}
              disabled={isSubmitting}
            >
              <SelectTrigger className="w-full border-[#e2e6f0] !h-9 rounded-lg text-sm bg-white">
                <SelectValue placeholder="Select Contact" />
              </SelectTrigger>
              <SelectContent className="bg-white border border-[#e2e6f0] max-h-[200px]">
                <SelectItem value="none">None</SelectItem>
                {contacts.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Activity/Notes Field */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Notes / Activity
            </label>
            <Input
              value={formActivity}
              onChange={(e) => onFormActivityChange(e.target.value)}
              placeholder="e.g. Follow up email"
              className="h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
              disabled={isSubmitting}
            />
          </div>

          {/* Stage Field */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Stage
            </label>
            <Select
              value={formStage}
              onValueChange={onFormStageChange}
              disabled={isSubmitting}
            >
              <SelectTrigger className="w-full border-[#e2e6f0] !h-9 rounded-lg text-sm bg-white">
                <SelectValue placeholder="Select Stage" />
              </SelectTrigger>
              <SelectContent className="bg-white border border-[#e2e6f0]">
                {stages.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <DialogFooter className="mt-4 gap-2 border-t pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
              className="rounded-lg h-9 border-gray-200 cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-black hover:bg-zinc-800 text-white rounded-lg h-9 shadow-sm cursor-pointer"
            >
              {isSubmitting ? (deal ? "Saving..." : "Creating...") : (deal ? "Save Changes" : "Create Deal")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
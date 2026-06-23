"use client";

import { Tag, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface TagHeaderPresenterProps {
  onAddClick?: () => void;
}

export function TagHeaderPresenter({ onAddClick }: TagHeaderPresenterProps) {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <div>
        <div className="flex items-center gap-2">
          <Tag className="h-6 w-6 text-gray-900" />
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Tags</h1>
        </div>
        <p className="text-gray-500 mt-1">Manage and organize your CRM tags.</p>
      </div>
      {onAddClick && (
        <Button onClick={onAddClick}>
          <Plus className="h-4 w-4 mr-1" /> New Tag
        </Button>
      )}
    </div>
  );
}
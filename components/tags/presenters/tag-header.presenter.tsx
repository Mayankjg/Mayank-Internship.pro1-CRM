"use client";

import { Tag } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TagHeaderPresenterProps {
  onAddClick: () => void;
}

export function TagHeaderPresenter({ onAddClick }: TagHeaderPresenterProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="space-y-1">
        <h1 className="text-xl-plus font-semibold tracking-tight text-foreground">
          Tags
        </h1>
        <p className="text-xs-plus text-muted-foreground">
          Manage and organize your CRM tags
        </p>
      </div>
      <Button onClick={onAddClick} variant="accent" className="gap-2">
        <Tag className="h-4 w-4" />
        Create Tag
      </Button>
    </div>
  );
}

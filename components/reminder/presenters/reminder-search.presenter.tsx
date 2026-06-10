"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export interface ReminderSearchPresenterProps {
  value: string;
  onChange: (value: string) => void;
}

export function ReminderSearchPresenter({ value, onChange }: ReminderSearchPresenterProps) {
  return (
    <div className="relative w-full max-w-sm">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <Input
        placeholder="Search by title or lead..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="pl-9"
      />
    </div>
  );
}

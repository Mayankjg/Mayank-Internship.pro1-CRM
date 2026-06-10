"use client";

import { Bell, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface ReminderHeaderPresenterProps {
  onAddClick: () => void;
}

export function ReminderHeaderPresenter({ onAddClick }: ReminderHeaderPresenterProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-2">
        <Bell className="h-6 w-6 text-gray-900" />
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Reminders</h1>
      </div>
      <Button onClick={onAddClick}>
        <Plus className="h-4 w-4 mr-1" /> New Reminder
      </Button>
    </div>
  );
}

"use client";

import { Bell, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface ReminderHeaderPresenterProps {
  onAddClick: () => void;
}

export function ReminderHeaderPresenter({ onAddClick }: ReminderHeaderPresenterProps) {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <div>
        <div className="flex items-center gap-2">
          <Bell className="h-6 w-6 text-gray-900" />
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Reminders</h1>
        </div>
        <p className="text-gray-500 mt-1">Manage follow-up reminders across all your leads.</p>
      </div>
      <Button onClick={onAddClick}>
        <Plus className="h-4 w-4 mr-1" /> New Reminder
      </Button>
    </div>
  );
}

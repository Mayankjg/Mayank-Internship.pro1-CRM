"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface ContactHeaderPresenterProps {
  onAddClick: () => void;
}

export function ContactHeaderPresenter({ onAddClick }: ContactHeaderPresenterProps) {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Contacts</h1>
        <p className="text-gray-500 mt-1">Contact-first CRM directory for leads and deals.</p>
      </div>
      <Button onClick={onAddClick}>
        <Plus className="h-4 w-4 mr-1" /> New Contact
      </Button>
    </div>
  );
}

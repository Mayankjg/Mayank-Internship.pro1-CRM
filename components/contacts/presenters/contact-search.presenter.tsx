"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export interface ContactSearchPresenterProps {
  value: string;
  onChange: (value: string) => void;
}

export function ContactSearchPresenter({ value, onChange }: ContactSearchPresenterProps) {
  return (
    <div className="relative max-w-sm">
      <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search contacts..."
        className="pl-9 bg-white border-gray-200 h-9 rounded-lg text-sm"
      />
    </div>
  );
}

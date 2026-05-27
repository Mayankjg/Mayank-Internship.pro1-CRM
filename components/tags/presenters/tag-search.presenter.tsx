"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

interface TagSearchPresenterProps {
  value: string;
  onChange: (value: string) => void;
}

export function TagSearchPresenter({
  value,
  onChange,
}: TagSearchPresenterProps) {
  return (
    <div className="relative w-full sm:w-72">
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        placeholder="Search tags..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 pl-10 bg-white"
      />
    </div>
  );
}

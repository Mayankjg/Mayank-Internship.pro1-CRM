"use client";

import {
  LeadListContainer,
} from "@/components/leads";

export default function LeadsPage() {
  return (
    <div className="space-y-6">
      {/* Leads Table with built-in tabs showing counts */}
      <LeadListContainer />
    </div>
  );
}

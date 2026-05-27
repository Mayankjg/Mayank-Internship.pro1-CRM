"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { OrganizationSelector } from "@/components/auth/organization-selector";
import { useMyOrg } from "@/hooks/use-org";
import type { ActiveOrg } from "@/types";

export default function SelectOrganizationPage() {
  const router = useRouter();
  const { data: orgsData, isLoading, isError } = useMyOrg();
  const [organizations, setOrganizations] = useState<ActiveOrg[]>([]);

  useEffect(() => {
    if (orgsData && Array.isArray(orgsData)) {
      setOrganizations(orgsData);

      // If only 1 org, auto-select and redirect to dashboard
      if (orgsData.length === 1) {
        router.replace("/dashboard");
      }
    }
  }, [orgsData, router]);

  // Handle error or no orgs
  useEffect(() => {
    if (isError) {
      router.replace("/organization");
    }
  }, [isError, router]);

  // Show loading state
  if (isLoading || organizations.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
          <span className="text-sm text-muted-foreground">Loading organizations...</span>
        </div>
      </div>
    );
  }

  // If only 1 org, don't show selector (redirecting in useEffect)
  if (organizations.length === 1) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
          <span className="text-sm text-muted-foreground">Entering workspace...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <OrganizationSelector organizations={organizations} />
    </div>
  );
}

"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useOrgStore } from "@/stores/org-store";
import type { ActiveOrg } from "@/types";

/**
 * useSelectOrg
 * Select an organization and redirect to dashboard.
 * Used after user chooses from the organization selector page.
 */
export function useSelectOrg() {
  const router = useRouter();
  const setOrg = useOrgStore((state) => state.setOrg);
  const [isPending, setIsPending] = useState(false);

  const selectOrg = useCallback(async (org: ActiveOrg) => {
    setIsPending(true);
    try {
      setOrg(org);
      toast.success(`Welcome to ${org.name}!`);
      router.replace("/dashboard");
      return { success: true };
    } catch (error) {
      toast.error("Failed to select organization. Please try again.");
      return { success: false, error };
    } finally {
      setIsPending(false);
    }
  }, [setOrg, router]);

  return {
    mutate: selectOrg,
    isPending,
  };
}

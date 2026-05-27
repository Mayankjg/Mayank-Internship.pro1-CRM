import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { ActiveOrg } from "@/types";

interface OrgState {
  // State
  activeOrg: ActiveOrg | null;

  // Actions
  setOrg: (org: ActiveOrg | null) => void;
  clearOrg: () => void;
}

export const useOrgStore = create<OrgState>()(
  persist(
    (set) => ({
      activeOrg: null,

      setOrg: (org) => set({ activeOrg: org }),

      clearOrg: () => set({ activeOrg: null }),
    }),
    {
      name: "org-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        activeOrg: state.activeOrg,
      }),
    }
  )
);

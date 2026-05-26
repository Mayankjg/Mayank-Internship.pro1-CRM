import { create } from "zustand";
import type { Lead } from "@/types/lead";

interface LeadState {
  // Selection
  selectedRows: Record<number, boolean>;
  selectAll: boolean;
  selectAllAcrossPages: boolean;

  // Actions
  toggleRowSelection: (id: number, isSelected: boolean) => void;
  setSelectAll: (value: boolean, leads?: Lead[]) => void;
  setSelectAllAcrossPages: (value: boolean) => void;
  clearSelection: () => void;
  getSelectedCount: (totalItems: number) => number;
  isLeadSelected: (id: number) => boolean;
}

export const useLeadStore = create<LeadState>((set, get) => ({
  // Initial state
  selectedRows: {},
  selectAll: false,
  selectAllAcrossPages: false,

  // Selection
  toggleRowSelection: (id, isSelected) =>
    set((state) => {
      const updated = { ...state.selectedRows };
      if (state.selectAllAcrossPages) {
        if (!isSelected) updated[id] = false;
        else delete updated[id];
      } else {
        if (isSelected) updated[id] = true;
        else delete updated[id];
      }
      const hasSelection = state.selectAllAcrossPages
        ? Object.values(updated).some((v) => v !== false)
        : Object.values(updated).some(Boolean);
      return {
        selectedRows: updated,
        selectAll: hasSelection ? state.selectAll : false,
      };
    }),

  setSelectAll: (value, leads = []) =>
    set(() => {
      if (value) {
        const selected: Record<number, boolean> = {};
        leads.forEach((lead) => (selected[Number(lead.id)] = true));
        return { selectAll: true, selectedRows: selected };
      }
      return { selectAll: false, selectedRows: {} };
    }),

  setSelectAllAcrossPages: (value) =>
    set({
      selectAllAcrossPages: value,
      selectedRows: {},
      selectAll: value,
    }),

  clearSelection: () =>
    set({
      selectedRows: {},
      selectAll: false,
      selectAllAcrossPages: false,
    }),

  getSelectedCount: (totalItems) => {
    const state = get();
    if (state.selectAllAcrossPages) {
      const excluded = Object.values(state.selectedRows).filter((v) => v === false).length;
      return totalItems - excluded;
    }
    return Object.values(state.selectedRows).filter(Boolean).length;
  },

  isLeadSelected: (id) => {
    const state = get();
    if (state.selectAllAcrossPages) {
      return state.selectedRows[id] !== false;
    }
    return !!state.selectedRows[id];
  },
}));

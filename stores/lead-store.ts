import { create } from "zustand";
import type { UILead } from "@/types";
import type { LeadStatus } from "@/types/lead/lead.constants";

export interface LeadFilterValues {
  source: string[];
  stage: string[];
  priority: string[];
  product: string[];
  assignedTo: string[];
  followUpDate: string | null;
}

const createDefaultFilters = (): LeadFilterValues => ({
  source:       [],
  stage:        [],
  priority:     [],
  product:      [],
  assignedTo:   [],
  followUpDate: null,
});

export interface LeadFormProductRow {
  product_id: string;
  quantity: number;
  unit_price: string;
  discount: string;
  note: string;
}

const DEFAULT_FORM_PRODUCT: LeadFormProductRow = {
  product_id: "",
  quantity: 1,
  unit_price: "",
  discount: "",
  note: "",
};

type LeadFormDraft = Pick<
  LeadState,
  | "formTitle"
  | "formStatus"
  | "formScore"
  | "formSource"
  | "formBudget"
  | "formCurrency"
  | "formExpectedClose"
  | "formNotes"
  | "formMetaIndustry"
  | "formMetaPriority"
  | "formFirstName"
  | "formLastName"
  | "formEmail"
  | "formCompany"
  | "formJobTitle"
  | "formContactSource"
  | "formProducts"
>;

const createDefaultLeadFormDraft = (): LeadFormDraft => ({
  formTitle: "",
  formStatus: "",
  formScore: "",
  formSource: "",
  formBudget: "",
  formCurrency: "INR",
  formExpectedClose: "",
  formNotes: "",
  formMetaIndustry: "",
  formMetaPriority: "",
  formFirstName: "",
  formLastName: "",
  formEmail: "",
  formCompany: "",
  formJobTitle: "",
  formContactSource: "",
  formProducts: [],
});

interface LeadState {
  // List UI
  activeTab: string;
  searchValue: string;
  filters: LeadFilterValues;
  currentPage: number;
  itemsPerPage: number;
  isFormOpen: boolean;
  isBulkAssignOpen: boolean;
  isBulkTransferOpen: boolean;
  isBulkTagOpen: boolean;
  isBulkStageOpen: boolean;
  isBulkFollowUpOpen: boolean;
  isBulkVoidOpen: boolean;

  // Create form draft
  formTitle: string;
  formStatus: LeadStatus | "";
  formScore: string;
  formSource: string;
  formBudget: string;
  formCurrency: string;
  formExpectedClose: string;
  formNotes: string;
  formMetaIndustry: string;
  formMetaPriority: string;
  formFirstName: string;
  formLastName: string;
  formEmail: string;
  formCompany: string;
  formJobTitle: string;
  formContactSource: string;
  formProducts: LeadFormProductRow[];

  // Selection
  selectedRows: Record<string, boolean>;
  selectAll: boolean;
  selectAllAcrossPages: boolean;

  // Actions
  setActiveTab: (value: string) => void;
  setSearchValue: (value: string) => void;
  setFilters: (value: LeadFilterValues | ((prev: LeadFilterValues) => LeadFilterValues)) => void;
  resetFilters: () => void;
  setCurrentPage: (value: number) => void;
  setItemsPerPage: (value: number) => void;
  setIsFormOpen: (value: boolean) => void;
  setIsBulkAssignOpen: (value: boolean) => void;
  setIsBulkTransferOpen: (value: boolean) => void;
  setIsBulkTagOpen: (value: boolean) => void;
  setIsBulkStageOpen: (value: boolean) => void;
  setIsBulkFollowUpOpen: (value: boolean) => void;
  setIsBulkVoidOpen: (value: boolean) => void;
  setFormTitle: (value: string) => void;
  setFormStatus: (value: LeadStatus | "") => void;
  setFormScore: (value: string) => void;
  setFormSource: (value: string) => void;
  setFormBudget: (value: string) => void;
  setFormCurrency: (value: string) => void;
  setFormExpectedClose: (value: string) => void;
  setFormNotes: (value: string) => void;
  setFormMetaIndustry: (value: string) => void;
  setFormMetaPriority: (value: string) => void;
  setFormFirstName: (value: string) => void;
  setFormLastName: (value: string) => void;
  setFormEmail: (value: string) => void;
  setFormCompany: (value: string) => void;
  setFormJobTitle: (value: string) => void;
  setFormContactSource: (value: string) => void;
  setFormProducts: (value: LeadFormProductRow[] | ((prev: LeadFormProductRow[]) => LeadFormProductRow[])) => void;
  addFormProduct: () => void;
  removeFormProduct: (index: number) => void;
  updateFormProduct: (index: number, field: keyof LeadFormProductRow, value: string | number) => void;
  resetLeadForm: () => void;
  toggleRowSelection: (id: string, isSelected: boolean) => void;
  setSelectAll: (value: boolean, leads?: UILead[]) => void;
  setSelectAllAcrossPages: (value: boolean) => void;
  clearSelection: () => void;
  getSelectedCount: (totalItems: number) => number;
  isLeadSelected: (id: string) => boolean;
}

export const useLeadStore = create<LeadState>((set, get) => ({
  // Initial state
  activeTab: "All",
  searchValue: "",
  filters: createDefaultFilters(),
  currentPage: 1,
  itemsPerPage: 25,
  isFormOpen: false,
  isBulkAssignOpen: false,
  isBulkTransferOpen: false,
  isBulkTagOpen: false,
  isBulkStageOpen: false,
  isBulkFollowUpOpen: false,
  isBulkVoidOpen: false,
  ...createDefaultLeadFormDraft(),
  selectedRows: {},
  selectAll: false,
  selectAllAcrossPages: false,

  // List UI
  setActiveTab: (value) => set({ activeTab: value }),
  setSearchValue: (value) => set({ searchValue: value }),
  setFilters: (value) =>
    set((state) => ({
      filters: typeof value === "function" ? value(state.filters) : value,
    })),
  resetFilters: () => set({ filters: createDefaultFilters() }),
  setCurrentPage: (value) => set({ currentPage: value }),
  setItemsPerPage: (value) => set({ itemsPerPage: value }),
  setIsFormOpen: (value) => set({ isFormOpen: value }),
  setIsBulkAssignOpen: (value) => set({ isBulkAssignOpen: value }),
  setIsBulkTransferOpen: (value) => set({ isBulkTransferOpen: value }),
  setIsBulkTagOpen: (value) => set({ isBulkTagOpen: value }),
  setIsBulkStageOpen: (value) => set({ isBulkStageOpen: value }),
  setIsBulkFollowUpOpen: (value) => set({ isBulkFollowUpOpen: value }),
  setIsBulkVoidOpen: (value) => set({ isBulkVoidOpen: value }),
  setFormTitle: (value) => set({ formTitle: value }),
  setFormStatus: (value) => set({ formStatus: value }),
  setFormScore: (value) => set({ formScore: value }),
  setFormSource: (value) => set({ formSource: value }),
  setFormBudget: (value) => set({ formBudget: value }),
  setFormCurrency: (value) => set({ formCurrency: value }),
  setFormExpectedClose: (value) => set({ formExpectedClose: value }),
  setFormNotes: (value) => set({ formNotes: value }),
  setFormMetaIndustry: (value) => set({ formMetaIndustry: value }),
  setFormMetaPriority: (value) => set({ formMetaPriority: value }),
  setFormFirstName: (value) => set({ formFirstName: value }),
  setFormLastName: (value) => set({ formLastName: value }),
  setFormEmail: (value) => set({ formEmail: value }),
  setFormCompany: (value) => set({ formCompany: value }),
  setFormJobTitle: (value) => set({ formJobTitle: value }),
  setFormContactSource: (value) => set({ formContactSource: value }),
  setFormProducts: (value) =>
    set((state) => ({
      formProducts: typeof value === "function" ? value(state.formProducts) : value,
    })),
  addFormProduct: () =>
    set((state) => ({
      formProducts: [...state.formProducts, { ...DEFAULT_FORM_PRODUCT }],
    })),
  removeFormProduct: (index) =>
    set((state) => ({
      formProducts: state.formProducts.filter((_, i) => i !== index),
    })),
  updateFormProduct: (index, field, value) =>
    set((state) => ({
      formProducts: state.formProducts.map((product, i) =>
        i === index ? { ...product, [field]: value } : product
      ),
    })),
  resetLeadForm: () => set(createDefaultLeadFormDraft()),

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
        const selected: Record<string, boolean> = {};
        leads.forEach((lead) => (selected[lead.id] = true));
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

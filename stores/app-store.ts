import { create } from "zustand";

interface AppState {
  // State
  error: string | null;

  // Actions
  setError: (message: string | null) => void;
  reset: () => void;
}

const initialState: Pick<AppState, "error"> = {
  error: null,
};

export const useAppStore = create<AppState>()((set) => ({
  ...initialState,

  setError: (error) => set({ error }),

  reset: () => set(initialState),
}));

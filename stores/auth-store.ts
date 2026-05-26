import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { AuthStatus } from "@/types";

export type { AuthStatus } from "@/types";

interface AuthState {
  // State
  authStatus: AuthStatus;
  userRole: 'agent' | 'admin' | 'manager' | 'owner' | null;
  userType: 'subuser' | 'customer' | null;

  // Actions
  setAuthStatus: (status: AuthStatus) => void;
  setUserRole: (role: 'agent' | 'admin' | 'manager' | 'owner' | null) => void;
  setUserType: (type: 'subuser' | 'customer' | null) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      authStatus: "unauthenticated",
      userRole: null,
      userType: null,

      setAuthStatus: (authStatus) => set({ authStatus }),

      setUserRole: (userRole) => set({ userRole }),

      setUserType: (userType) => set({ userType }),

      clearAuth: () =>
        set({
          authStatus: "unauthenticated",
          userRole: null,
          userType: null,
        }),
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        authStatus: state.authStatus,
        userRole: state.userRole,
        userType: state.userType,
      }),
    }
  )
);

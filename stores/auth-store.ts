import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { AuthStatus, AuthUser } from "@/types";

export type { AuthStatus } from "@/types";

interface AuthState {
  // State
  authStatus: AuthStatus;
  user: AuthUser | null;
  userRole: 'agent' | 'admin' | 'manager' | 'owner' | null;
  userType: 'subuser' | 'customer' | null;

  // Actions
  setAuthStatus: (status: AuthStatus) => void;
  setUser: (user: AuthUser | null) => void;
  setUserRole: (role: 'agent' | 'admin' | 'manager' | 'owner' | null) => void;
  setUserType: (type: 'subuser' | 'customer' | null) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      authStatus: "unauthenticated",
      user: null,
      userRole: null,
      userType: null,

      setAuthStatus: (authStatus) => set({ authStatus }),

      setUser: (user) => set({ user }),

      setUserRole: (userRole) => set({ userRole }),

      setUserType: (userType) => set({ userType }),

      clearAuth: () =>
        set({
          authStatus: "unauthenticated",
          user: null,
          userRole: null,
          userType: null,
        }),
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        authStatus: state.authStatus,
        user: state.user,
        userRole: state.userRole,
        userType: state.userType,
      }),
    }
  )
);

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import {
  authService,
  type LoginPayload,
  type RegisterPayload,
  type ForgotPasswordPayload,
  type VerifyOtpPayload,
  type ResetPasswordPayload,
} from "@/services/auth-service";
import { orgService } from "@/services/org-service";
import { orgKeys } from "@/hooks/use-org";
import { useAuthStore } from "@/stores/auth-store";
import { useAppStore } from "@/stores/app-store";
import { useOrgStore } from "@/stores/org-store";
import { toActiveOrgFromList } from "@/types";
import { getUserFriendlyError } from "@/lib/errors";
import { decodeAccessToken } from "@/lib/utils/jwt-utils";
import { clearStorageOnLogout } from "@/lib/utils/storage-utils";
import {
  setLoggingOut,
  setCurrentToken,
  getCurrentToken,
} from "@/lib/core/api";

/* =========================
   Query Keys
========================= */

export const authKeys = {
  all: ["auth"] as const,
};

/* =========================
   useAuthInit
   Run once on app mount to rehydrate auth state from the stored token.
========================= */

export function useAuthInit() {
  const authStatus = useAuthStore((state: any) => state.authStatus);
  const setAuthStatus = useAuthStore((state: any) => state.setAuthStatus);
  const setUserRole = useAuthStore((state: any) => state.setUserRole);
  const setUserType = useAuthStore((state: any) => state.setUserType);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const token = getCurrentToken();

    if (token) {
      try {
        const decoded = decodeAccessToken(token);

        if (decoded && decoded.exp * 1000 > Date.now()) {
          setUserRole(decoded.role ?? null);
          setUserType(decoded.type ?? null);
          setAuthStatus("authenticated");
          setIsReady(true);
          return;
        }
      } catch {
        // Malformed token — fall through to cleanup
      }

      // Expired or invalid — clear everything
      setCurrentToken(null);
      clearStorageOnLogout();
    }

    setAuthStatus("unauthenticated");
    setUserRole(null);
    setUserType(null);
    setIsReady(true);
  }, [setAuthStatus, setUserRole, setUserType]);

  return { isReady, authStatus };
}

/* =========================
   useLogin
   After login:
   - User HAS an org  → /dashboard
   - User has NO org  → /organization  (create or join)
========================= */

interface LoginOptions {
  skipSuccessToast?: boolean;
}

export function useLogin(options?: LoginOptions) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const setAuthStatus = useAuthStore((state: any) => state.setAuthStatus);
  const setUser = useAuthStore((state: any) => state.setUser);
  const setUserRole = useAuthStore((state: any) => state.setUserRole);
  const setUserType = useAuthStore((state: any) => state.setUserType);

  const mutation = useMutation({
    // res.data → ApiResponse<LoginData>
    // = { success, message, data: { user, accessToken } }
    // refreshToken is an HttpOnly cookie — never touches JS
    mutationFn: (credentials: LoginPayload) =>
      authService.login(credentials).then((res) => res.data),

    onSuccess: async (response) => {
      if (!response.success || !response.data?.accessToken) {
        setAuthStatus("unauthenticated");
        toast.error(response.message ?? "Login failed. Please try again.");
        return;
      }

      setCurrentToken(response.data.accessToken);
      const decoded = decodeAccessToken(response.data.accessToken);

      if (!decoded) {
        setAuthStatus("unauthenticated");
        setCurrentToken(null);
        toast.error("Login failed. Invalid token received.");
        return;
      }

      // Store user data from response
      if (response.data.user) {
        setUser({
          id: response.data.user.id,
          name: response.data.user.name,
          email: response.data.user.email,
          is_active: response.data.user.is_active === 1,
          role: decoded.role,
          type: decoded.type,
        });
      }

      setUserRole(decoded.role ?? null);
      setUserType(decoded.type ?? null);
      setAuthStatus("authenticated");

      if (!options?.skipSuccessToast) {
        toast.success(response.message ?? "Login successful!");
      }

      // Check if user already belongs to an org.
      // New users are "homeless" — no org yet — send to /organization.
      // Users with 1 org → auto-select → dashboard.
      // Users with 2+ orgs → organization selector page.
      try {
        // Fetch via React Query to populate the cache and avoid double-fetching
        const orgResData = await queryClient.fetchQuery({
          queryKey: orgKeys.myOrg,
          queryFn: () => orgService.getMyOrganizations().then((res) => res.data),
          staleTime: 60 * 1000,
        });

        const orgCount = orgResData.data?.organizations?.length ?? 0;

        if (orgResData.success && orgCount > 0) {
          if (orgCount === 1) {
            // Single org — auto-select and go to dashboard
            const org = orgResData.data!.organizations![0];
            useOrgStore.getState().setOrg(toActiveOrgFromList(org));
            router.replace("/dashboard");
          } else {
            // Multiple orgs — show selector
            router.replace("/select-organization");
          }
        } else {
          // No orgs — create or join
          router.replace("/organization");
        }
      } catch {
        // No org found → redirect to create/join
        router.replace("/organization");
      }
    },

    onError: (error) => {
      setAuthStatus("unauthenticated");
      toast.error(getUserFriendlyError(error, "login"));
    },
  });

  return {
    ...mutation,
    isLoggingIn: mutation.isPending,
  };
}

/* =========================
   useRegister
========================= */

export function useRegister() {
  const router = useRouter();

  const mutation = useMutation({
    // res.data → ApiResponse<RegisterData>
    // = { success, message, data: { user } }
    mutationFn: async (payload: RegisterPayload) => {
      const res = await authService.register(payload);

      if (!res.data.success) {
        const error: any = new Error(res.data.message ?? "Registration failed");
        error.response = {
          status: 400,
          data: { success: false, message: res.data.message },
        };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response) => {
      toast.success(response.message ?? "Registration successful! Please login.");
      router.replace("/login");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "register"));
    },
  });

  return {
    ...mutation,
    isRegistering: mutation.isPending,
  };
}

/* =========================
   useLogout
========================= */

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const clearAuth = useAuthStore((state: any) => state.clearAuth);
  const reset = useAppStore((state: any) => state.reset);

  const performLogout = () => {
    queryClient.cancelQueries();
    queryClient.clear();
    setCurrentToken(null);
    clearAuth();
    reset();
    clearStorageOnLogout();
    setLoggingOut(false);
    router.replace("/login");
  };

  return useMutation({
    mutationFn: () => {
      setLoggingOut(true);
      return authService.logout();
      // Server clears the HttpOnly refresh token cookie
    },
    onSuccess: performLogout,
    onError: performLogout, // always clear local state even if API fails
  });
}

/* =========================
   useForgotPassword
========================= */

export function useForgotPassword() {
  return useMutation({
    // Form calls mutate(email) with a plain string —
    // wrap it into { email } so the body is always an object, never a raw string
    mutationFn: (email: string) =>
      authService.forgotPassword({ email }).then((res) => res.data),
  });
}

/* =========================
   useVerifyOtp
========================= */

export function useVerifyOtp() {
  return useMutation({
    mutationFn: (payload: VerifyOtpPayload) =>
      authService.verifyOtp(payload).then((res) => res.data),
  });
}

/* =========================
   useResetPassword
========================= */

export function useResetPassword() {
  return useMutation({
    mutationFn: (payload: ResetPasswordPayload) =>
      authService.resetPassword(payload).then((res) => res.data),
  });
}
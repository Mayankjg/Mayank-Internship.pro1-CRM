import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import {
  authService,
  type LoginPayload,
  type RegisterPayload,
} from "@/services/auth-service";
import { useAuthStore } from "@/stores/auth-store";
import { useAppStore } from "@/stores/app-store";
import { getUserFriendlyError } from "@/lib/errors";
import { decodeAccessToken } from "@/lib/utils/jwt-utils";
import { clearStorageOnLogout } from "@/lib/utils/storage-utils";
import { setLoggingOut, setCurrentToken, getCurrentToken } from "@/lib/core/api";

/* =========================
   Query Keys
========================= */

export const authKeys = {
  all: ["auth"] as const,
};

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
        
        if (decoded && decoded.exp && decoded.exp * 1000 > Date.now()) {
          setUserRole(decoded.role);
          setUserType(decoded.type);
          setAuthStatus("authenticated");
          setIsReady(true);
          return;
        }
      } catch {
        // Invalid token - fall through to cleanup
      }
      
      // Expired or invalid token cleanup
      setCurrentToken(null);
      clearStorageOnLogout();
    }
    
    // No token, expired token, or invalid token all end up here
    setAuthStatus("unauthenticated");
    setUserRole(null);
    setUserType(null);
    setIsReady(true);
  }, [setAuthStatus, setUserRole, setUserType]); 

  return { isReady, authStatus };
}

/* =========================
   Login
========================= */

interface LoginApiResponse {
  success: boolean;
  accessToken?: string;
  message?: string;
}

interface LoginOptions {
  skipSuccessToast?: boolean;
}

export function useLogin(options?: LoginOptions) {
  const router = useRouter();
  const setAuthStatus = useAuthStore((state: any) => state.setAuthStatus);
  const setUserRole = useAuthStore((state: any) => state.setUserRole);
  const setUserType = useAuthStore((state: any) => state.setUserType);

  const mutation = useMutation({
    mutationFn: async (credentials: LoginPayload) => {
      const res = await authService.login(credentials);
      return res.data as LoginApiResponse; 
    },
    onSuccess: (response) => {
      if (response.success && response.accessToken) {
        setCurrentToken(response.accessToken);

        const decoded = decodeAccessToken(response.accessToken);
        
        if (decoded) {
          setUserRole(decoded.role);
          setUserType(decoded.type);
          setAuthStatus("authenticated");
          
          if (!options?.skipSuccessToast) {
            toast.success("Login successful!");
          }
          router.replace("/dashboard");
        } else {
          setAuthStatus("unauthenticated");
          setCurrentToken(null);
          toast.error("Login failed. Please try again.");
        }
      } else {
        setAuthStatus("unauthenticated");
        const errorMessage = response.message || "Login failed. Please try again.";
        toast.error(errorMessage);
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
   Register
========================= */

export function useRegister() {
  const router = useRouter();
  const loginMutation = useLogin({ skipSuccessToast: true });

  const mutation = useMutation({
    mutationFn: async (payload: RegisterPayload) => {
      const res = await authService.register(payload);
      
      if (!res.data.success) {
        const error: any = new Error(res.data.message || "Registration failed");
        error.response = {
          status: 400,
          data: {
            success: false,
            error: res.data.error,
            message: res.data.message,
          },
        };
        throw error;
      }
      
      return { response: res.data, payload };
    },
    onSuccess: async ({ response, payload }) => {
      toast.success("Registration successful! Logging you in...");
      
      try {
        await loginMutation.mutateAsync({
          email: payload.email,
          password: payload.password || "",
        });
      } catch (loginError) {
        toast.info("Please login with your credentials.");
        router.replace("/login");
      }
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
   Logout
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
    router.replace("/login");
    setLoggingOut(false);
  };

  return useMutation({
    mutationFn: () => {
      setLoggingOut(true);
      return authService.logout();
    },
    onSuccess: () => {
      performLogout();
    },
    onError: () => {
      performLogout();
    },
  });
}

/* =========================
   Forgot Password - Send OTP
========================= */

export function useForgotPassword() {
  return useMutation({
    mutationFn: async (email: string) => {
      const res = await authService.forgotPassword(email);
      return res.data;
    },
  });
}

/* =========================
   Forgot Password - Verify OTP
========================= */

export function useVerifyOtp() {
  return useMutation({
    mutationFn: async (payload: { email: string; otp: string }) => {
      const res = await authService.verifyOtp(payload);
      return res.data;
    },
  });
}

/* =========================
   Forgot Password - Reset Password
========================= */

export function useResetPassword() {
  return useMutation({
    mutationFn: async (payload: { email: string; otp: string; newPassword: string }) => {
      const res = await authService.resetPassword(payload);
      return res.data;
    },
  });
}

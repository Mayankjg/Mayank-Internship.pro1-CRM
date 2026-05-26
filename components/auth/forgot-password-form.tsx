"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  forgotPasswordSchema,
  newPasswordSchema,
  type ForgotPasswordFormData,
  type NewPasswordFormData,
} from "@/lib/validators/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { useForgotPassword, useVerifyOtp, useResetPassword } from "@/hooks/use-auth";
import { useState, useEffect } from "react";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

// Helper functions
function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!domain) return email;
  const visible = local.slice(0, 2);
  return `${visible}***@${domain}`;
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

// Step 1: Email Input
function SearchStep({ onSuccess }: { onSuccess: (email: string) => void }) {
  const forgotPasswordMutation = useForgotPassword();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = (data: ForgotPasswordFormData) => {
    forgotPasswordMutation.mutate(data.email, {
      onSuccess: (response: any) => {
        if (response.success) {
          onSuccess(data.email);
          toast.success("OTP sent to your email!");
        } else {
          toast.error(response.message || "Failed to send OTP. Please try again.");
        }
      },
      onError: (error: any) => {
        toast.error(error instanceof Error ? error.message : "Failed to send OTP");
      },
    });
  };

  return (
    <div className="w-full max-w-lg">
      <div className="mb-8">
        <h1 className="text-3xl text-foreground">Forgot Password</h1>
      </div>

      <div className="text-center mb-6">
        <h2 className="text-lg mb-2 text-foreground">Trouble Logging In?</h2>
        <p className="text-foreground">
          Enter your email to receive a verification code.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <Input
            id="email"
            type="email"
            placeholder="Email"
            className="h-12"
            {...register("email")}
          />
          {errors.email && (
            <p className="text-xs text-destructive mt-1">{errors.email.message}</p>
          )}
        </div>

        <Button type="submit" className="w-full h-12" disabled={forgotPasswordMutation.isPending}>
          {forgotPasswordMutation.isPending ? "Sending..." : "Send OTP"}
        </Button>
      </form>

      <p className="text-center text-sm mt-6">
        <Link href="/login" className="text-primary hover:underline inline-flex items-center">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Login
        </Link>
      </p>
    </div>
  );
}

// Step 2: OTP Verification
function OtpStep({
  email,
  onVerified,
  onChangeEmail,
}: {
  email: string;
  onVerified: (otp: string) => void;
  onChangeEmail: () => void;
}) {
  const [otp, setOtp] = useState("");
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);

  const forgotPasswordMutation = useForgotPassword();
  const verifyOtpMutation = useVerifyOtp();

  useEffect(() => {
    if (countdown <= 0) {
      setCanResend(true);
      return;
    }
    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleResend = () => {
    if (!canResend) return;
    forgotPasswordMutation.mutate(email, {
      onSuccess: (response: any) => {
        if (response.success) {
          setOtp("");
          setCountdown(60);
          setCanResend(false);
          toast.success("OTP resent successfully!");
        } else {
          toast.error(response.message || "Failed to resend OTP. Please try again.");
        }
      },
      onError: (error: any) => {
        toast.error(error instanceof Error ? error.message : "Failed to resend OTP");
      },
    });
  };

  const handleVerify = () => {
    if (otp.length !== 6) {
      toast.error("Please enter 6-digit OTP");
      return;
    }
    verifyOtpMutation.mutate(
      { email, otp },
      {
        onSuccess: (response: any) => {
          if (response.success) {
            onVerified(otp);
            toast.success("OTP verified! Please set your new password.");
          } else {
            toast.error(response.message || "Invalid OTP. Please try again.");
          }
        },
        onError: (error: any) => {
          toast.error(error instanceof Error ? error.message : "Invalid OTP");
        },
      }
    );
  };

  return (
    <div className="w-full max-w-lg">
      <div className="mb-8">
        <h6 className="uppercase tracking-wider mb-3 text-foreground">VERIFICATION</h6>
        <h1 className="text-3xl text-foreground">Reset Your Password</h1>
      </div>

      <p className="mb-2 text-foreground">Just one step away to reset your password!</p>
      <p className="mb-1 text-foreground">OTP sent via Email to {maskEmail(email)}</p>
      <button
        type="button"
        onClick={onChangeEmail}
        className="text-primary text-sm hover:underline mb-6 block"
      >
        Change email
      </button>

      <form onSubmit={(e) => { e.preventDefault(); handleVerify(); }}>
        <div className="mb-4">
          <Input
            type="text"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            placeholder="Enter 6-digit OTP"
            className="h-12 text-center text-2xl tracking-widest"
          />
        </div>

        <p className="text-center mb-4 text-foreground">{formatTime(countdown)}</p>

        <p className="text-center text-sm mb-6 text-foreground">
          Didn&apos;t receive code?{" "}
          <button
            type="button"
            onClick={handleResend}
            disabled={!canResend || forgotPasswordMutation.isPending}
            className={canResend ? "text-primary hover:underline" : "text-muted-foreground cursor-not-allowed"}
          >
            Resend OTP
          </button>
        </p>

        <Button
          type="submit"
          className="w-full h-12"
          disabled={verifyOtpMutation.isPending || otp.length !== 6}
        >
          {verifyOtpMutation.isPending ? "Verifying..." : "Verify OTP"}
        </Button>
      </form>
    </div>
  );
}

// Step 3: Reset Password
function ResetStep({
  email,
  otp,
  onSuccess,
}: {
  email: string;
  otp: string;
  onSuccess: () => void;
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const resetPasswordMutation = useResetPassword();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<NewPasswordFormData>({
    resolver: zodResolver(newPasswordSchema),
  });

  const onSubmit = (data: NewPasswordFormData) => {
    resetPasswordMutation.mutate(
      {
        email,
        otp,
        new_password: data.password,
      },
      {
        onSuccess: (response: any) => {
          if (response.success) {
            onSuccess();
            toast.success("Password reset successfully!");
          } else {
            toast.error(response.message || "Failed to reset password. Please try again.");
          }
        },
        onError: (error: any) => {
          toast.error(error instanceof Error ? error.message : "Failed to reset password");
        },
      }
    );
  };

  return (
    <div className="w-full max-w-lg">
      <div className="mb-8">
        <h6 className="uppercase tracking-wider mb-3 text-foreground">RESET</h6>
        <h1 className="text-3xl text-foreground">Set New Password</h1>
      </div>

      <p className="mb-6 text-foreground">
        Create a strong password for your account.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="New Password"
              className="h-12 pr-10"
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          {errors.password && (
            <p className="text-xs text-destructive mt-1">{errors.password.message}</p>
          )}
        </div>

        <div>
          <div className="relative">
            <Input
              id="confirm_password"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirm New Password"
              className="h-12 pr-10"
              {...register("confirm_password")}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          {errors.confirm_password && (
            <p className="text-xs text-destructive mt-1">{errors.confirm_password.message}</p>
          )}
        </div>

        <p className="text-xs text-muted-foreground">
          Password must be at least 8 characters with uppercase, lowercase, number, and special character.
        </p>

        <Button
          type="submit"
          className="w-full h-12"
          disabled={resetPasswordMutation.isPending}
        >
          {resetPasswordMutation.isPending ? "Resetting..." : "Reset Password"}
        </Button>
      </form>

      <p className="text-center text-sm mt-6">
        <Link href="/login" className="text-primary hover:underline inline-flex items-center">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Login
        </Link>
      </p>
    </div>
  );
}

// Step 4: Success
function SuccessStep() {
  return (
    <div className="w-full max-w-lg">
      <div className="mb-8">
        <h6 className="uppercase tracking-wider mb-3 text-foreground">SUCCESS</h6>
        <h1 className="text-3xl text-foreground">Password Reset!</h1>
      </div>
      <p className="mb-6 text-foreground">
        Your password has been reset successfully.
        <br />
        You can now log in with your new password.
      </p>
      <Button asChild className="w-full h-12">
        <Link href="/login">Back to Login</Link>
      </Button>
    </div>
  );
}

// Main Component
export function ForgotPasswordForm() {
  const [step, setStep] = useState<"search" | "otp" | "reset" | "success">("search");
  const [userEmail, setUserEmail] = useState("");
  const [verifiedOtp, setVerifiedOtp] = useState("");

  switch (step) {
    case "search":
      return <SearchStep onSuccess={(email) => { setUserEmail(email); setStep("otp"); }} />;
    case "otp":
      return (
        <OtpStep
          email={userEmail}
          onVerified={(otp) => { setVerifiedOtp(otp); setStep("reset"); }}
          onChangeEmail={() => setStep("search")}
        />
      );
    case "reset":
      return <ResetStep email={userEmail} otp={verifiedOtp} onSuccess={() => setStep("success")} />;
    case "success":
      return <SuccessStep />;
  }
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Loader2, CheckCircle, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useJoinByEmail } from "@/hooks/use-invite";

interface JoinHandlerProps {
  token: string | null;
}

export function JoinHandler({ token }: JoinHandlerProps) {
  const router = useRouter();
  
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    password: "",
    confirmPassword: "",
    phone: "",
  });

  const [success, setSuccess] = useState(false);
  const [orgName, setOrgName] = useState("");

  const { mutate: joinByEmail, isPending, isError, error } = useJoinByEmail();

  const isValid =
    token &&
    form.firstName.trim().length >= 1 &&
    form.lastName.trim().length >= 1 &&
    form.password.length >= 8 &&
    form.password === form.confirmPassword;

  const handleSubmit = () => {
    if (!token || !isValid) return;

    joinByEmail(
      {
        token,
        firstName: form.firstName,
        lastName: form.lastName,
        password: form.password,
        phone: form.phone || undefined,
      },
      {
        onSuccess: (response) => {
          if (response?.success && response.data?.organization) {
            setOrgName(response.data.organization.name);
            setSuccess(true);
          }
        },
      }
    );
  };

  // ── Invalid token state ──────────────────────────────────────────────────────
  if (!token) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center gap-5 max-w-sm w-full text-center p-8 rounded-2xl border border-destructive/30 bg-destructive/5"
      >
        <div className="p-4 rounded-full bg-destructive/10 text-destructive">
          <AlertTriangle className="h-8 w-8" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-foreground mb-2">
            Invalid Invitation Link
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            This invitation link is invalid or missing a token. Please check your email
            and try again, or contact your administrator.
          </p>
        </div>
        <button
          onClick={() => router.replace("/login")}
          className="mt-2 text-sm font-medium text-primary underline underline-offset-4 hover:text-primary/80 transition-colors"
        >
          Go to Login →
        </button>
      </motion.div>
    );
  }

  // ── Success state ────────────────────────────────────────────────────────────
  if (success) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center gap-5 max-w-sm w-full text-center p-8 rounded-2xl border border-primary/30 bg-primary/5"
      >
        <div className="p-4 rounded-full bg-primary/10 text-primary">
          <CheckCircle className="h-8 w-8" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-foreground mb-2">
            Welcome to {orgName}!
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Your account has been set up successfully. You can now log in with your email
            and password.
          </p>
        </div>
        <Button
          onClick={() => router.replace("/login")}
          className="mt-2"
        >
          Go to Login
        </Button>
      </motion.div>
    );
  }

  // ── Error state ──────────────────────────────────────────────────────────────
  if (isError) {
    const message =
      (error as any)?.response?.data?.message ??
      (error as Error)?.message ??
      "Failed to accept invitation. The link may have expired.";

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center gap-5 max-w-sm w-full text-center p-8 rounded-2xl border border-destructive/30 bg-destructive/5"
      >
        <div className="p-4 rounded-full bg-destructive/10 text-destructive">
          <AlertTriangle className="h-8 w-8" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-foreground mb-2">
            Invitation Failed
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {message}
          </p>
        </div>
        <button
          onClick={() => router.replace("/login")}
          className="mt-2 text-sm font-medium text-primary underline underline-offset-4 hover:text-primary/80 transition-colors"
        >
          Go to Login →
        </button>
      </motion.div>
    );
  }

  // ── Form state ───────────────────────────────────────────────────────────────
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="w-full max-w-md space-y-6 p-8 rounded-2xl border bg-card shadow-sm"
    >
      <div className="space-y-2">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Accept Invitation
        </h2>
        <p className="text-sm text-muted-foreground">
          Complete your profile to join the organization.
        </p>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="firstName">First Name *</Label>
            <Input
              id="firstName"
              placeholder="John"
              value={form.firstName}
              onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
              disabled={isPending}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lastName">Last Name *</Label>
            <Input
              id="lastName"
              placeholder="Doe"
              value={form.lastName}
              onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
              disabled={isPending}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password *</Label>
          <Input
            id="password"
            type="password"
            placeholder="Min. 8 characters"
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            disabled={isPending}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirm Password *</Label>
          <Input
            id="confirmPassword"
            type="password"
            placeholder="Re-enter password"
            value={form.confirmPassword}
            onChange={(e) => setForm((f) => ({ ...f, confirmPassword: e.target.value }))}
            disabled={isPending}
          />
          {form.confirmPassword && form.password !== form.confirmPassword && (
            <p className="text-xs text-destructive">Passwords do not match.</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">Phone (optional)</Label>
          <Input
            id="phone"
            type="tel"
            placeholder="Enter phone number"
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            disabled={isPending}
          />
        </div>

        <Button
          className="w-full"
          onClick={handleSubmit}
          disabled={!isValid || isPending}
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Setting up your account...
            </>
          ) : (
            "Accept & Create Account"
          )}
        </Button>
      </div>
    </motion.div>
  );
}

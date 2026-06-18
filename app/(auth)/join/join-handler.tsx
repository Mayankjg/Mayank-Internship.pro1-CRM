"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Loader2,
  CheckCircle,
  AlertTriangle,
  User,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SearchableCountryCode } from "@/components/ui/searchable-country-code";
import { AuthCard } from "@/components/auth/auth-card";
import { COUNTRY_CODES } from "@/config/constants";
import { getPhonePlaceholder, getPhoneMaxLength } from "@/lib/validators/auth";
import { useJoinByEmail } from "@/hooks/use-invite";

interface JoinHandlerProps {
  token: string | null;
}

export function JoinHandler({ token }: JoinHandlerProps) {
  const router = useRouter();

  const [form, setForm] = useState({
    fullName:        "",
    password:        "",
    confirmPassword: "",
    phone:           "",
    country_code:    "+91",
  });

  const [showPassword, setShowPassword]             = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [success, setSuccess]                       = useState(false);
  const [orgName, setOrgName]                       = useState("");

  const [phoneConfig, setPhoneConfig] = useState({
    countryCode: "IN",
    placeholder: getPhonePlaceholder("IN"),
    maxLength:   getPhoneMaxLength("IN"),
  });

  const { mutate: joinByEmail, isPending, isError, error } = useJoinByEmail();

  const getPasswordStrength = (password: string) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    return strength;
  };

  const passwordStrength = getPasswordStrength(form.password);
  const strengthLabels = ["Weak", "Fair", "Good", "Strong", "Very Strong"];
  const strengthColors = [
    "bg-red-500",
    "bg-orange-500",
    "bg-yellow-500",
    "bg-green-500",
    "bg-emerald-500",
  ];

  const isValid =
    token &&
    form.fullName.trim().length >= 1 &&
    form.password.length >= 8 &&
    /[A-Z]/.test(form.password) &&
    /[a-z]/.test(form.password) &&
    /[0-9]/.test(form.password) &&
    /[^A-Za-z0-9]/.test(form.password) &&
    form.password === form.confirmPassword;

  const handleSubmit = () => {
    if (!token || !isValid) return;

    const phoneValue = form.phone?.trim()
      ? `${form.country_code}${form.phone.trim()}`
      : undefined;

    joinByEmail(
      {
        token,
        fullName: form.fullName.trim(),
        password: form.password,
        phone:    phoneValue,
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
        <Button onClick={() => router.replace("/login")} className="mt-2">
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
          <p className="text-sm text-muted-foreground leading-relaxed">{message}</p>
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
    <AuthCard isLoading={isPending}>
      <motion.div
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <h2 className="text-3xl font-bold tracking-tight text-foreground">
          Accept Invitation
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Complete your profile to join the organization.
        </p>
      </motion.div>

      <motion.div
        className="mt-6 space-y-4"
        initial="hidden"
        animate="visible"
        variants={{
          hidden: {},
          visible: {
            transition: { staggerChildren: 0.06, delayChildren: 0.1 },
          },
        }}
      >
        {/* Full Name */}
        <motion.div variants={{ hidden: { opacity: 0, y: 6 }, visible: { opacity: 1, y: 0 } }}>
          <label htmlFor="fullName" className="block text-sm font-medium text-foreground mb-2">
            Full name
          </label>
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              <User className="h-4 w-4" />
            </div>
            <Input
              id="fullName"
              type="text"
              placeholder="John Doe"
              value={form.fullName}
              onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
              className="h-11 pl-10"
              disabled={isPending}
              autoComplete="name"
              autoFocus
            />
          </div>
        </motion.div>

        {/* Phone */}
        <motion.div variants={{ hidden: { opacity: 0, y: 6 }, visible: { opacity: 1, y: 0 } }}>
          <label htmlFor="phone" className="block text-sm font-medium text-foreground mb-2">
            Phone <span className="text-muted-foreground font-normal">(optional)</span>
          </label>
          <div className="flex gap-2">
            <div className="w-28 flex-shrink-0">
              <SearchableCountryCode
                options={COUNTRY_CODES}
                value={phoneConfig.countryCode}
                onValueChange={(id, code) => {
                  setPhoneConfig({
                    countryCode: id,
                    placeholder: getPhonePlaceholder(id),
                    maxLength:   getPhoneMaxLength(id),
                  });
                  setForm((f) => ({ ...f, country_code: code, phone: "" }));
                }}
                className="[&>div]:h-11!"
              />
            </div>
            <Input
              id="phone"
              type="tel"
              inputMode="numeric"
              placeholder={phoneConfig.placeholder}
              maxLength={phoneConfig.maxLength}
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              className="h-11 flex-1"
              disabled={isPending}
              autoComplete="tel"
              onKeyDown={(e) => {
                const allowed =
                  /[0-9]/.test(e.key) ||
                  ["Backspace", "Delete", "Tab", "ArrowLeft", "ArrowRight"].includes(e.key);
                if (!allowed) e.preventDefault();
              }}
            />
          </div>
        </motion.div>

        {/* Password */}
        <motion.div variants={{ hidden: { opacity: 0, y: 6 }, visible: { opacity: 1, y: 0 } }}>
          <label htmlFor="password" className="block text-sm font-medium text-foreground mb-2">
            Password
          </label>
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              <Lock className="h-4 w-4" />
            </div>
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Min 8 chars, 1 upper, 1 number, 1 special"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              className="h-11 pl-10 pr-10"
              disabled={isPending}
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {form.password && (
            <div className="mt-2 space-y-2">
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                      i < passwordStrength
                        ? strengthColors[passwordStrength - 1]
                        : "bg-muted"
                    }`}
                  />
                ))}
              </div>
              {passwordStrength > 0 && (
                <p className="text-xs text-muted-foreground">
                  Strength: {strengthLabels[passwordStrength - 1]}
                </p>
              )}
            </div>
          )}
        </motion.div>

        {/* Confirm Password */}
        <motion.div variants={{ hidden: { opacity: 0, y: 6 }, visible: { opacity: 1, y: 0 } }}>
          <label htmlFor="confirmPassword" className="block text-sm font-medium text-foreground mb-2">
            Confirm password
          </label>
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              <Lock className="h-4 w-4" />
            </div>
            <Input
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Re-enter your password"
              value={form.confirmPassword}
              onChange={(e) => setForm((f) => ({ ...f, confirmPassword: e.target.value }))}
              className="h-11 pl-10 pr-10"
              disabled={isPending}
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {form.confirmPassword && form.password !== form.confirmPassword && (
            <p className="text-sm font-medium text-destructive mt-1 animate-in fade-in duration-200">
              Passwords do not match.
            </p>
          )}
        </motion.div>

        {/* Submit */}
        <motion.div variants={{ hidden: { opacity: 0, y: 6 }, visible: { opacity: 1, y: 0 } }}>
          <Button
            className="w-full h-11 text-base font-medium rounded-xl bg-gradient-to-r from-indigo-500 via-indigo-600 to-violet-600 hover:from-indigo-600 hover:via-violet-600 hover:to-violet-700 text-white shadow-lg transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.02] hover:shadow-xl active:scale-[0.98] disabled:hover:scale-100 disabled:active:scale-100 disabled:opacity-70"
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
        </motion.div>
      </motion.div>
    </AuthCard>
  );
}
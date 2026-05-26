"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { registerSchema, type RegisterFormData } from "@/lib/validators/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail, Lock, User, Building2, Eye, EyeOff } from "lucide-react";
import { useRegister } from "@/hooks/use-auth";
import { AuthCard } from "./auth-card";
import { PhoneInput } from "@/components/ui/phone-input";

export function RegisterForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const router = useRouter();
  const registerMutation = useRegister();

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      organizationName: "",
      phone: "",
      phoneCountryCode: "IN",
    },
  });

  const passwordValue = form.watch("password") ?? "";

  const onSubmit = (data: RegisterFormData) => {
    setGlobalError(null);
    registerMutation.mutate(data);
  };

  // Password strength calculation
  const getPasswordStrength = (password: string) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    return strength;
  };

  const passwordStrength = getPasswordStrength(passwordValue);
  const strengthLabels = ["Weak", "Fair", "Good", "Strong", "Very Strong"];
  const strengthColors = [
    "bg-red-500",
    "bg-orange-500",
    "bg-yellow-500",
    "bg-green-500",
    "bg-emerald-500",
  ];

  const isPending = registerMutation.isPending;

  return (
    <AuthCard isLoading={isPending}>
      <motion.div
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <h2 className="text-3xl font-bold tracking-tight text-foreground">
          Build your revenue engine
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Set up your CRM in under 60 seconds.
        </p>
      </motion.div>

      <motion.div
        className="mt-8 space-y-5"
        initial="hidden"
        animate="visible"
        variants={{
          hidden: {},
          visible: {
            transition: { staggerChildren: 0.06, delayChildren: 0.1 },
          },
        }}
      >
        {globalError && (
          <motion.div variants={{ hidden: { opacity: 0 }, visible: { opacity: 1 } }}>
            <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
              <p className="text-sm text-destructive">{globalError}</p>
            </div>
          </motion.div>
        )}

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="firstName" className="block text-sm font-medium text-foreground mb-2">
                First name
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  <User className="h-4 w-4" />
                </div>
                <Input
                  {...form.register("firstName")}
                  id="firstName"
                  type="text"
                  placeholder="John"
                  className="h-11 pl-10"
                  disabled={isPending}
                  autoComplete="given-name"
                  autoFocus
                />
              </div>
              {form.formState.errors.firstName && (
                <p className="text-sm font-medium text-destructive mt-1 animate-in fade-in duration-200">
                  {form.formState.errors.firstName.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="lastName" className="block text-sm font-medium text-foreground mb-2">
                Last name
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  <User className="h-4 w-4" />
                </div>
                <Input
                  {...form.register("lastName")}
                  id="lastName"
                  type="text"
                  placeholder="Doe"
                  className="h-11 pl-10"
                  disabled={isPending}
                  autoComplete="family-name"
                />
              </div>
              {form.formState.errors.lastName && (
                <p className="text-sm font-medium text-destructive mt-1 animate-in fade-in duration-200">
                  {form.formState.errors.lastName.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-foreground mb-2">
              Email address
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                <Mail className="h-4 w-4" />
              </div>
              <Input
                {...form.register("email")}
                id="email"
                type="email"
                placeholder="you@company.com"
                className="h-11 pl-10"
                disabled={isPending}
                autoComplete="email"
              />
            </div>
            {form.formState.errors.email && (
              <p className="text-sm font-medium text-destructive mt-1 animate-in fade-in duration-200">
                {form.formState.errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-foreground mb-2">
              Password
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                <Lock className="h-4 w-4" />
              </div>
              <Input
                {...form.register("password")}
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Min 8 chars, 1 upper, 1 number, 1 special"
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
            {passwordValue && (
              <div className="mt-2 space-y-2">
                <div className="flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <div
                      key={i}
                      className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                        i < passwordStrength ? strengthColors[passwordStrength - 1] : "bg-muted"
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
            {form.formState.errors.password && (
              <p className="text-sm font-medium text-destructive mt-1 animate-in fade-in duration-200">
                {form.formState.errors.password.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-foreground mb-2">
              Phone (optional)
            </label>
            <PhoneInput
              value={form.watch("phone") ?? ""}
              countryCode={form.watch("phoneCountryCode") ?? "IN"}
              onChange={(phone, countryCode) => {
                form.setValue("phone", phone);
                form.setValue("phoneCountryCode", countryCode);
              }}
              placeholder="Enter phone number"
              disabled={isPending}
            />
            {form.formState.errors.phone && (
              <p className="text-sm font-medium text-destructive mt-1 animate-in fade-in duration-200">
                {form.formState.errors.phone.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="organizationName" className="block text-sm font-medium text-foreground mb-2">
              Organization name
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                <Building2 className="h-4 w-4" />
              </div>
              <Input
                {...form.register("organizationName")}
                id="organizationName"
                type="text"
                placeholder="Acme Corp"
                className="h-11 pl-10"
                disabled={isPending}
              />
            </div>
            {form.formState.errors.organizationName && (
              <p className="text-sm font-medium text-destructive mt-1 animate-in fade-in duration-200">
                {form.formState.errors.organizationName.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            className="w-full h-11 text-base font-medium rounded-xl bg-gradient-to-r from-indigo-500 via-indigo-600 to-violet-600 hover:from-indigo-600 hover:via-violet-600 hover:to-violet-700 text-white shadow-lg transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.02] hover:shadow-xl active:scale-[0.98] disabled:hover:scale-100 disabled:active:scale-100 disabled:opacity-70"
            disabled={isPending}
          >
            {isPending ? "Creating account..." : "Create account"}
          </Button>
        </form>

        <div className="pt-2 text-center">
          <p className="text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-primary hover:text-primary/80 underline-offset-4 hover:underline transition-all duration-200"
            >
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </AuthCard>
  );
}

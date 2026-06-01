"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Mail, Key } from "lucide-react";
import { AuthCard } from "./auth-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useJoinByEmail, useJoinByCode } from "@/hooks/use-invite";

const joinByTokenSchema = z.object({
  token: z
    .string()
    .trim()
    .min(6, "Token must be at least 6 characters")
    .max(255),
});

const joinByCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .min(6, "Invite code must be at least 6 characters")
    .max(50),
});

type JoinByTokenFormData = z.infer<typeof joinByTokenSchema>;
type JoinByCodeFormData  = z.infer<typeof joinByCodeSchema>;

interface JoinOrganizationFormProps {
  onBack: () => void;
}

export function JoinOrganizationForm({ onBack }: JoinOrganizationFormProps) {
  const [activeTab, setActiveTab] = useState<"email" | "code">("email");

  // Two separate mutations — one per join method
  const joinByEmailMutation = useJoinByEmail();
  const joinByCodeMutation  = useJoinByCode();
  // router, toast, and success handling are inside each hook

  const isPending = joinByEmailMutation.isPending || joinByCodeMutation.isPending;

  const tokenForm = useForm<JoinByTokenFormData>({
    resolver: zodResolver(joinByTokenSchema),
    defaultValues: { token: "" },
  });

  const codeForm = useForm<JoinByCodeFormData>({
    resolver: zodResolver(joinByCodeSchema),
    defaultValues: { code: "" },
  });

  const onSubmitToken = (data: JoinByTokenFormData) => {
    joinByEmailMutation.mutate({ token: data.token });
  };

  const onSubmitCode = (data: JoinByCodeFormData) => {
    joinByCodeMutation.mutate({ code: data.code });
  };

  return (
    <AuthCard isLoading={isPending}>
      <motion.div
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="mb-4 -ml-2"
          disabled={isPending}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">
          Join Organization
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Enter your invitation details to join
        </p>
      </motion.div>

      <motion.div
        className="mt-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
      >
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "email" | "code")}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="email">Email Invite</TabsTrigger>
            <TabsTrigger value="code">Invite Code</TabsTrigger>
          </TabsList>

          <TabsContent value="email" className="mt-6">
            <form onSubmit={tokenForm.handleSubmit(onSubmitToken)} className="space-y-5">
              <div>
                <label htmlFor="token" className="block text-sm font-medium text-foreground mb-2">
                  Invitation Token
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    <Mail className="h-4 w-4" />
                  </div>
                  <Input
                    {...tokenForm.register("token")}
                    id="token"
                    type="text"
                    placeholder="a9192310a938..."
                    className="h-11 pl-10 font-mono"
                    disabled={isPending}
                    autoFocus
                  />
                </div>
                {tokenForm.formState.errors.token && (
                  <p className="text-sm font-medium text-destructive mt-1 animate-in fade-in duration-200">
                    {tokenForm.formState.errors.token.message}
                  </p>
                )}
                <p className="text-xs text-muted-foreground mt-2">
                  Paste the token from your invitation email, or just click
                  the link in the email — it will bring you here automatically.
                </p>
              </div>

              <Button
                type="submit"
                className="w-full h-11 text-base font-medium rounded-xl bg-gradient-to-r from-indigo-500 via-indigo-600 to-violet-600 hover:from-indigo-600 hover:via-violet-600 hover:to-violet-700 text-white shadow-lg transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.02] hover:shadow-xl active:scale-[0.98] disabled:hover:scale-100 disabled:active:scale-100 disabled:opacity-70"
                disabled={isPending}
              >
                {joinByEmailMutation.isPending ? "Joining..." : "Join Organization"}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="code" className="mt-6">
            <form onSubmit={codeForm.handleSubmit(onSubmitCode)} className="space-y-5">
              <div>
                <label htmlFor="code" className="block text-sm font-medium text-foreground mb-2">
                  Invitation Code
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    <Key className="h-4 w-4" />
                  </div>
                  <Input
                    {...codeForm.register("code")}
                    id="code"
                    type="text"
                    placeholder="J8HE-9KCB"
                    className="h-11 pl-10 font-mono"
                    disabled={isPending}
                  />
                </div>
                {codeForm.formState.errors.code && (
                  <p className="text-sm font-medium text-destructive mt-1 animate-in fade-in duration-200">
                    {codeForm.formState.errors.code.message}
                  </p>
                )}
                <p className="text-xs text-muted-foreground mt-2">
                  Enter the short invite code shared with you e.g. J8HE-9KCB
                </p>
              </div>

              <Button
                type="submit"
                className="w-full h-11 text-base font-medium rounded-xl bg-gradient-to-r from-indigo-500 via-indigo-600 to-violet-600 hover:from-indigo-600 hover:via-violet-600 hover:to-violet-700 text-white shadow-lg transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.02] hover:shadow-xl active:scale-[0.98] disabled:hover:scale-100 disabled:active:scale-100 disabled:opacity-70"
                disabled={isPending}
              >
                {joinByCodeMutation.isPending ? "Joining..." : "Join Organization"}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </motion.div>
    </AuthCard>
  );
}
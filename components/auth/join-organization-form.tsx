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
import { useJoinOrg } from "@/hooks/use-org";

// invitationToken — the token from the email invite link (inv_...)
const joinByTokenSchema = z.object({
  invitationToken: z
    .string()
    .trim()
    .min(6, "Invitation token must be at least 6 characters")
    .max(255),
});

const joinByCodeSchema = z.object({
  inviteCode: z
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
  const joinOrgMutation = useJoinOrg();
  // router, toast, and success handling are all inside useJoinOrg

  const isPending = joinOrgMutation.isPending;

  const tokenForm = useForm<JoinByTokenFormData>({
    resolver: zodResolver(joinByTokenSchema),
    defaultValues: { invitationToken: "" },
  });

  const codeForm = useForm<JoinByCodeFormData>({
    resolver: zodResolver(joinByCodeSchema),
    defaultValues: { inviteCode: "" },
  });

  const onSubmitToken = (data: JoinByTokenFormData) => {
    joinOrgMutation.mutate({ invitationToken: data.invitationToken });
  };

  const onSubmitCode = (data: JoinByCodeFormData) => {
    joinOrgMutation.mutate({ inviteCode: data.inviteCode });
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
                <label htmlFor="invitationToken" className="block text-sm font-medium text-foreground mb-2">
                  Invitation Token
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    <Mail className="h-4 w-4" />
                  </div>
                  <Input
                    {...tokenForm.register("invitationToken")}
                    id="invitationToken"
                    type="text"
                    placeholder="inv_5f4a8b2c9d..."
                    className="h-11 pl-10 font-mono"
                    disabled={isPending}
                    autoFocus
                  />
                </div>
                {tokenForm.formState.errors.invitationToken && (
                  <p className="text-sm font-medium text-destructive mt-1 animate-in fade-in duration-200">
                    {tokenForm.formState.errors.invitationToken.message}
                  </p>
                )}
                <p className="text-xs text-muted-foreground mt-2">
                  Paste the invitation token from the email you received
                </p>
              </div>

              <Button
                type="submit"
                className="w-full h-11 text-base font-medium rounded-xl bg-gradient-to-r from-indigo-500 via-indigo-600 to-violet-600 hover:from-indigo-600 hover:via-violet-600 hover:to-violet-700 text-white shadow-lg transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.02] hover:shadow-xl active:scale-[0.98] disabled:hover:scale-100 disabled:active:scale-100 disabled:opacity-70"
                disabled={isPending}
              >
                {isPending ? "Joining..." : "Join Organization"}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="code" className="mt-6">
            <form onSubmit={codeForm.handleSubmit(onSubmitCode)} className="space-y-5">
              <div>
                <label htmlFor="inviteCode" className="block text-sm font-medium text-foreground mb-2">
                  Invitation Code
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    <Key className="h-4 w-4" />
                  </div>
                  <Input
                    {...codeForm.register("inviteCode")}
                    id="inviteCode"
                    type="text"
                    placeholder="ABC123"
                    className="h-11 pl-10 font-mono"
                    disabled={isPending}
                  />
                </div>
                {codeForm.formState.errors.inviteCode && (
                  <p className="text-sm font-medium text-destructive mt-1 animate-in fade-in duration-200">
                    {codeForm.formState.errors.inviteCode.message}
                  </p>
                )}
                <p className="text-xs text-muted-foreground mt-2">
                  Enter the short invite code shared with you
                </p>
              </div>

              <Button
                type="submit"
                className="w-full h-11 text-base font-medium rounded-xl bg-gradient-to-r from-indigo-500 via-indigo-600 to-violet-600 hover:from-indigo-600 hover:via-violet-600 hover:to-violet-700 text-white shadow-lg transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.02] hover:shadow-xl active:scale-[0.98] disabled:hover:scale-100 disabled:active:scale-100 disabled:opacity-70"
                disabled={isPending}
              >
                {isPending ? "Joining..." : "Join Organization"}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </motion.div>
    </AuthCard>
  );
}
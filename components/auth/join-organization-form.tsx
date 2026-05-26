"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Mail, Key } from "lucide-react";
import { AuthCard } from "./auth-card";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const joinByEmailSchema = z.object({
  inviteEmail: z.string().email("Invalid email address"),
});

const joinByCodeSchema = z.object({
  inviteCode: z
    .string()
    .trim()
    .min(6, "Invite code must be at least 6 characters")
    .max(50),
});

type JoinByEmailFormData = z.infer<typeof joinByEmailSchema>;
type JoinByCodeFormData = z.infer<typeof joinByCodeSchema>;

interface JoinOrganizationFormProps {
  onBack: () => void;
}

export function JoinOrganizationForm({ onBack }: JoinOrganizationFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"email" | "code">("email");
  const router = useRouter();

  const emailForm = useForm<JoinByEmailFormData>({
    resolver: zodResolver(joinByEmailSchema),
    defaultValues: {
      inviteEmail: "",
    },
  });

  const codeForm = useForm<JoinByCodeFormData>({
    resolver: zodResolver(joinByCodeSchema),
    defaultValues: {
      inviteCode: "",
    },
  });

  const onSubmitEmail = async (data: JoinByEmailFormData) => {
    setIsLoading(true);
    try {
      // TODO: Call API to join by email
      console.log("Joining by email:", data);
      
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500));
      
      toast.success("Successfully joined organization!");
      router.replace("/dashboard");
    } catch (error) {
      toast.error("Failed to join organization. Please check your invite.");
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmitCode = async (data: JoinByCodeFormData) => {
    setIsLoading(true);
    try {
      // TODO: Call API to join by code
      console.log("Joining by code:", data);
      
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500));
      
      toast.success("Successfully joined organization!");
      router.replace("/dashboard");
    } catch (error) {
      toast.error("Invalid invite code. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthCard isLoading={isLoading}>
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
          disabled={isLoading}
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
            <form onSubmit={emailForm.handleSubmit(onSubmitEmail)} className="space-y-5">
              <div>
                <label
                  htmlFor="inviteEmail"
                  className="block text-sm font-medium text-foreground mb-2"
                >
                  Invitation Email
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    <Mail className="h-4 w-4" />
                  </div>
                  <Input
                    {...emailForm.register("inviteEmail")}
                    id="inviteEmail"
                    type="email"
                    placeholder="you@example.com"
                    className="h-11 pl-10"
                    disabled={isLoading}
                    autoFocus
                  />
                </div>
                {emailForm.formState.errors.inviteEmail && (
                  <p className="text-sm font-medium text-destructive mt-1 animate-in fade-in duration-200">
                    {emailForm.formState.errors.inviteEmail.message}
                  </p>
                )}
                <p className="text-xs text-muted-foreground mt-2">
                  You've received an invitation to join an organization
                </p>
              </div>

              <Button
                type="submit"
                className="w-full h-11 text-base font-medium rounded-xl bg-gradient-to-r from-indigo-500 via-indigo-600 to-violet-600 hover:from-indigo-600 hover:via-violet-600 hover:to-violet-700 text-white shadow-lg transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.02] hover:shadow-xl active:scale-[0.98] disabled:hover:scale-100 disabled:active:scale-100 disabled:opacity-70"
                disabled={isLoading}
              >
                {isLoading ? "Joining..." : "Join Organization"}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="code" className="mt-6">
            <form onSubmit={codeForm.handleSubmit(onSubmitCode)} className="space-y-5">
              <div>
                <label
                  htmlFor="inviteCode"
                  className="block text-sm font-medium text-foreground mb-2"
                >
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
                    placeholder="inv_5f4a8b2c9d..."
                    className="h-11 pl-10 font-mono"
                    disabled={isLoading}
                    autoFocus
                  />
                </div>
                {codeForm.formState.errors.inviteCode && (
                  <p className="text-sm font-medium text-destructive mt-1 animate-in fade-in duration-200">
                    {codeForm.formState.errors.inviteCode.message}
                  </p>
                )}
                <p className="text-xs text-muted-foreground mt-2">
                  Enter the invitation code shared with you
                </p>
              </div>

              <Button
                type="submit"
                className="w-full h-11 text-base font-medium rounded-xl bg-gradient-to-r from-indigo-500 via-indigo-600 to-violet-600 hover:from-indigo-600 hover:via-violet-600 hover:to-violet-700 text-white shadow-lg transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.02] hover:shadow-xl active:scale-[0.98] disabled:hover:scale-100 disabled:active:scale-100 disabled:opacity-70"
                disabled={isLoading}
              >
                {isLoading ? "Joining..." : "Join Organization"}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </motion.div>
    </AuthCard>
  );
}

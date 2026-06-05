"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Building2, Users, LogOut } from "lucide-react";
import { AuthCard } from "./auth-card";
import { CreateOrganizationForm } from "./create-organization-form";
import { JoinOrganizationForm } from "./join-organization-form";
import { useLogout } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";

type ViewMode = "choice" | "create" | "join";

export function OrganizationChoice() {
  const [viewMode, setViewMode] = useState<ViewMode>("choice");
  const logoutMutation = useLogout();

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  if (viewMode === "create") {
    return <CreateOrganizationForm onBack={() => setViewMode("choice")} />;
  }

  if (viewMode === "join") {
    return <JoinOrganizationForm onBack={() => setViewMode("choice")} />;
  }

  return (
    <AuthCard>
      <motion.div
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex items-start justify-between gap-4"
      >
        <div className="flex-1">
          <h2 className="text-3xl font-bold tracking-tight text-foreground">
            Organization Setup
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Create your own organization or join an existing one
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLogout}
          disabled={logoutMutation.isPending}
          className="text-primary hover:text-primary hover:bg-primary/10 flex items-center gap-2 shrink-0"
        >
          <LogOut className="h-4 w-4" />
          {logoutMutation.isPending ? "Logging out..." : "Logout"}
        </Button>
      </motion.div>

      <motion.div
        className="mt-8 space-y-4"
        initial="hidden"
        animate="visible"
        variants={{
          hidden: {},
          visible: {
            transition: { staggerChildren: 0.1, delayChildren: 0.1 },
          },
        }}
      >
        <motion.button
          variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }}
          onClick={() => setViewMode("create")}
          className="w-full p-6 rounded-xl border-2 border-border hover:border-primary transition-all duration-200 bg-card hover:bg-accent/50 text-left group"
        >
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
              <Building2 className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-foreground mb-1">
                Create New Organization
              </h3>
              <p className="text-sm text-muted-foreground">
                Start fresh with your own organization and invite team members
              </p>
            </div>
          </div>
        </motion.button>

        <motion.button
          variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }}
          onClick={() => setViewMode("join")}
          className="w-full p-6 rounded-xl border-2 border-border hover:border-primary transition-all duration-200 bg-card hover:bg-accent/50 text-left group"
        >
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
              <Users className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-foreground mb-1">
                Join an Organization
              </h3>
              <p className="text-sm text-muted-foreground">
                Use an invitation code or email invite to join an existing organization
              </p>
            </div>
          </div>
        </motion.button>
      </motion.div>
    </AuthCard>
  );
}

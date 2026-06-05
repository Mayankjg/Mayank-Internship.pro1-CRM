"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Building2, Loader2, LogOut } from "lucide-react";
import { AuthCard } from "./auth-card";
import { useSelectOrg } from "@/hooks/use-select-org";
import { useLogout } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import type { ActiveOrg } from "@/types";

interface OrganizationSelectorProps {
  organizations: ActiveOrg[];
}

export function OrganizationSelector({ organizations }: OrganizationSelectorProps) {
  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(null);
  const selectOrgMutation = useSelectOrg();
  const logoutMutation = useLogout();

  const handleSelectOrg = (org: ActiveOrg) => {
    setSelectedOrgId(org.id);
    // Immediately trigger the organization selection
    selectOrgMutation.mutate(org);
  };

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const isPending = selectOrgMutation.isPending;

  return (
    <AuthCard isLoading={isPending}>
      <motion.div
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex items-start justify-between gap-4"
      >
        <div className="flex-1">
          <h2 className="text-3xl font-bold tracking-tight text-foreground">
            Select Organization
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Choose which organization you want to work with
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLogout}
          disabled={isPending || logoutMutation.isPending}
          className="text-primary hover:text-primary hover:bg-primary/10 flex items-center gap-2 shrink-0"
        >
          <LogOut className="h-4 w-4" />
          {logoutMutation.isPending ? "Logging out..." : "Logout"}
        </Button>
      </motion.div>

      <motion.div
        className="mt-8 space-y-3"
        initial="hidden"
        animate="visible"
        variants={{
          hidden: {},
          visible: {
            transition: { staggerChildren: 0.08, delayChildren: 0.1 },
          },
        }}
      >
        {organizations.map((org) => (
          <motion.button
            key={org.id}
            variants={{
              hidden: { opacity: 0, x: -10 },
              visible: { opacity: 1, x: 0 },
            }}
            onClick={() => handleSelectOrg(org)}
            disabled={isPending}
            className={`w-full p-4 rounded-xl border-2 transition-all duration-200 text-left group ${
              selectedOrgId === org.id
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50 bg-card hover:bg-accent/50"
            }`}
          >
            <div className="flex items-center gap-4">
              <div
                className={`p-3 rounded-lg transition-colors ${
                  selectedOrgId === org.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground"
                }`}
              >
                {org.logo_url ? (
                  <img
                    src={org.logo_url}
                    alt={org.name}
                    className="h-6 w-6 object-contain"
                  />
                ) : (
                  <Building2 className="h-6 w-6" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-semibold text-foreground truncate">
                  {org.name}
                </h3>
                <p className="text-sm text-muted-foreground">
                  <span className="capitalize">{org.role}</span> • {org.slug}
                </p>
              </div>
              {selectedOrgId === org.id && isPending && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                >
                  <Loader2 className="h-5 w-5 text-primary animate-spin" />
                </motion.div>
              )}
            </div>
          </motion.button>
        ))}
      </motion.div>
    </AuthCard>
  );
}

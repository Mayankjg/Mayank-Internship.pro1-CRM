"use client";

import { useRouter } from "next/navigation";
import { Building2, ChevronsUpDown, Check, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useOrgStore } from "@/stores/org-store";
import { useMyOrg } from "@/hooks/use-org";
import { cn } from "@/lib/utils";
import type { ActiveOrg } from "@/types";

export function OrganizationSwitcher() {
  const router = useRouter();
  const { activeOrg, setOrg } = useOrgStore();
  const { data: organizations } = useMyOrg();

  const handleSelectOrg = (org: typeof activeOrg) => {
    if (!org) return;
    setOrg(org);
    // Refresh the page to load new org data
    router.refresh();
  };

  const handleCreateOrg = () => {
    router.push("/organization");
  };

  // If no active org, show placeholder
  if (!activeOrg) {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={handleCreateOrg}
        className="gap-2 text-muted-foreground"
      >
        <Plus className="h-4 w-4" />
        <span className="hidden sm:inline">Create Organization</span>
      </Button>
    );
  }

  const orgCount = organizations?.length ?? 0;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="gap-2 max-w-[200px] md:max-w-[240px] justify-start px-2 hover:bg-accent"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10 text-primary flex-shrink-0">
            {activeOrg.logo_url ? (
              <img
                src={activeOrg.logo_url}
                alt={activeOrg.name}
                className="h-5 w-5 object-contain"
              />
            ) : (
              <Building2 className="h-4 w-4" />
            )}
          </div>
          <div className="flex flex-col items-start text-left min-w-0 flex-1">
            <span className="text-sm font-medium truncate w-full">
              {activeOrg.name}
            </span>
            <span className="text-xs text-muted-foreground capitalize">
              {activeOrg.role}
            </span>
          </div>
          {orgCount > 1 && (
            <ChevronsUpDown className="h-4 w-4 text-muted-foreground flex-shrink-0" />
          )}
        </Button>
      </DropdownMenuTrigger>

      {orgCount > 1 && (
        <DropdownMenuContent align="start" className="w-[240px]">
          <DropdownMenuLabel className="text-xs text-muted-foreground">
            Switch Organization
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {organizations?.map((org: ActiveOrg) => (
            <DropdownMenuItem
              key={org.id}
              onClick={() => handleSelectOrg(org)}
              className={cn(
                "flex items-center gap-2 cursor-pointer",
                org.id === activeOrg.id && "bg-accent"
              )}
            >
              <div className="flex h-6 w-6 items-center justify-center rounded bg-muted">
                {org.logo_url ? (
                  <img
                    src={org.logo_url}
                    alt={org.name}
                    className="h-4 w-4 object-contain"
                  />
                ) : (
                  <Building2 className="h-3 w-3" />
                )}
              </div>
              <span className="flex-1 truncate text-sm">{org.name}</span>
              {org.id === activeOrg.id && (
                <Check className="h-4 w-4 text-primary flex-shrink-0" />
              )}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleCreateOrg} className="cursor-pointer">
            <Plus className="h-4 w-4 mr-2" />
            Create or Join Organization
          </DropdownMenuItem>
        </DropdownMenuContent>
      )}
    </DropdownMenu>
  );
}

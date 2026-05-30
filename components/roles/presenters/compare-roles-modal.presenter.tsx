"use client";

import { useState, useEffect } from "react";
import { ArrowLeftRight, Check, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { UIRole } from "@/types/role/role.ui";
import type { RoleComparisonData } from "@/types/role/role.api";
import { cn } from "@/lib/utils";

interface Props {
  roles: UIRole[];
  initialRoleId?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Provide a compare function — either mock or real API call */
  compareRoles: (roleA: UIRole, roleB: UIRole) => RoleComparisonData;
}

export function CompareRolesModalPresenter({
  roles,
  initialRoleId,
  open,
  onOpenChange,
  compareRoles,
}: Props) {
  const [roleA, setRoleA] = useState(initialRoleId ?? "");
  const [roleB, setRoleB] = useState("");
  const [comparison, setComparison] = useState<RoleComparisonData | null>(null);

  useEffect(() => {
    if (initialRoleId) setRoleA(initialRoleId);
  }, [initialRoleId]);

  useEffect(() => {
    if (!open) {
      setComparison(null);
      setRoleB("");
    }
  }, [open]);

  const handleCompare = () => {
    const a = roles.find((r) => r.id === roleA);
    const b = roles.find((r) => r.id === roleB);
    if (!a || !b) return;
    setComparison(compareRoles(a, b));
  };

  const nameA = roles.find((r) => r.id === roleA)?.name ?? "Role A";
  const nameB = roles.find((r) => r.id === roleB)?.name ?? "Role B";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ArrowLeftRight className="h-5 w-5" />
            Compare Roles
          </DialogTitle>
          <DialogDescription>
            Select two roles to see a side-by-side permission comparison.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4 py-2">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Role A</label>
            <Select value={roleA} onValueChange={setRoleA}>
              <SelectTrigger>
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent>
                {roles.map((r) => (
                  <SelectItem key={r.id} value={r.id} disabled={r.id === roleB}>
                    {r.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Role B</label>
            <Select value={roleB} onValueChange={setRoleB}>
              <SelectTrigger>
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent>
                {roles.map((r) => (
                  <SelectItem key={r.id} value={r.id} disabled={r.id === roleA}>
                    {r.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button onClick={handleCompare} disabled={!roleA || !roleB} className="w-full">
          Compare
        </Button>

        {comparison && (
          <ScrollArea className="flex-1 min-h-0 max-h-[400px] -mx-6 px-6">
            <div className="space-y-4 pb-4">
              <ComparisonSection
                title={`Shared (${comparison.shared.length})`}
                permissions={comparison.shared}
                variant="shared"
              />
              <ComparisonSection
                title={`Only in ${nameA} (${comparison.onlyInA.length})`}
                permissions={comparison.onlyInA}
                variant="onlyA"
              />
              <ComparisonSection
                title={`Only in ${nameB} (${comparison.onlyInB.length})`}
                permissions={comparison.onlyInB}
                variant="onlyB"
              />
            </div>
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  );
}

function ComparisonSection({
  title,
  permissions,
  variant,
}: {
  title: string;
  permissions: string[];
  variant: "shared" | "onlyA" | "onlyB";
}) {
  if (permissions.length === 0) return null;

  return (
    <div>
      <h4 className="text-sm font-medium mb-2">{title}</h4>
      <div className="flex flex-wrap gap-1.5">
        {permissions.map((p) => (
          <Badge
            key={p}
            variant="secondary"
            className={cn(
              "text-xs font-normal gap-1",
              variant === "shared" && "bg-green-50 text-green-700 border-green-200",
              variant === "onlyA" && "bg-blue-50 text-blue-700 border-blue-200",
              variant === "onlyB" && "bg-amber-50 text-amber-700 border-amber-200"
            )}
          >
            {variant === "shared" && <Check className="h-3 w-3" />}
            {variant !== "shared" && <Minus className="h-3 w-3" />}
            {p}
          </Badge>
        ))}
      </div>
    </div>
  );
}

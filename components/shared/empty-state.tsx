import { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="rounded-xl border border-dashed bg-white px-6 py-14 text-center">
      <Icon className="mx-auto h-10 w-10 text-muted-foreground/60" />
      <p className="mt-3 text-sm font-medium text-foreground">{title}</p>
      <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button className="mt-5" variant="accent" onClick={onAction}>
          <Icon className="mr-2 h-4 w-4" />
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

interface NoResultsStateProps {
  searchQuery: string;
  entityName: string;
}

export function NoResultsState({ searchQuery, entityName }: NoResultsStateProps) {
  return (
    <div className="py-14 text-center text-sm text-muted-foreground bg-white rounded-lg border">
      No {entityName} match "{searchQuery}". Try another search.
    </div>
  );
}

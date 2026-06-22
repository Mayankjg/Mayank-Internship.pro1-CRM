import { ShieldAlert } from "lucide-react";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

export function AccessDenied() {
  return (
    <Empty className="min-h-[360px] border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <ShieldAlert className="size-5" />
        </EmptyMedia>
        <EmptyTitle>Access restricted</EmptyTitle>
        <EmptyDescription>
          You do not have permission to view this area. Ask an admin to update your role permissions.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

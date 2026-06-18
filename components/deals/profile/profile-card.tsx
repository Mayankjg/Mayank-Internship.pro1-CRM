import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

interface ProfileCardProps {
  title: string;
  action?: string;
  onAction?: () => void;
  actionButton?: ReactNode;
  children: ReactNode;
}

export function ProfileCard({ title, action, onAction, actionButton, children }: ProfileCardProps) {
  return (
    <Card className="gap-0 rounded-[14px] border border-border py-0 shadow-none ring-0 bg-white">
      <CardHeader className="flex flex-row items-center justify-between rounded-t-[14px] border-b border-border px-[15px] pb-[11px] pt-[13px]">
        <span className="text-xs-plus font-semibold uppercase tracking-[0.07em] text-muted-foreground">
          {title}
        </span>
        {actionButton ? actionButton : action ? (
          <Button
            className="h-auto p-0 text-sm font-medium hover:opacity-85"
            onClick={onAction}
            size="sm"
            type="button"
            variant="link"
          >
            {action}
          </Button>
        ) : null}
      </CardHeader>
      <CardContent className="px-[15px] py-[13px]">{children}</CardContent>
    </Card>
  );
}
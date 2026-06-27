import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface ProfileCardProps {
  title: ReactNode;
  action?: string;
  onAction?: () => void;
  actionButton?: ReactNode;
  children: ReactNode;
}

export function ProfileCard({ title, action, onAction, actionButton, children }: ProfileCardProps) {
  return (
    <Card className="gap-0 rounded-[16px] border-0 p-[20px] shadow-[0_4px_20px_rgba(0,0,0,0.05)] ring-0 bg-white">
      <div className="flex flex-row items-center justify-between mb-[16px]">
        <div className="text-[13px] font-extrabold tracking-[0.06em] text-[#9A9BA6] uppercase flex items-center gap-1.5">
          {title}
        </div>
        {actionButton ? actionButton : action ? (
          <Button
            className="h-auto p-0 text-[14px] font-bold text-[#5B57E0] hover:text-[#5B57E0]/90 transition-colors shadow-none hover:no-underline"
            onClick={onAction}
            size="sm"
            type="button"
            variant="link"
          >
            {action}
          </Button>
        ) : null}
      </div>
      <CardContent className="p-0">{children}</CardContent>
    </Card>
  );
}
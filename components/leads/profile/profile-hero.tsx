"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { LeadInfo } from "./types";

interface ProfileHeroProps {
  lead: LeadInfo;
}

export function ProfileHero({ lead }: ProfileHeroProps) {
  return (
    <Card className="mb-4 gap-0 rounded-[16px] border border-border py-0 shadow-none ring-0">
      <CardContent className="flex flex-wrap items-start gap-4 p-[18px_22px]">
        <Avatar className="size-[54px] shrink-0" size="lg">
          <AvatarFallback className="bg-primary/10 text-2xl font-semibold text-primary">
            {lead.initials}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-[200px] flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-2xl font-semibold text-primary-dark">{lead.name}</span>
            <Badge variant="emerald">{lead.status}</Badge>

          </div>
          <div className="mt-[3px] text-sm text-muted-foreground">{lead.company}</div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1">
              <span className="text-sm font-medium text-muted-foreground">
                Stage:
              </span>
              <Badge variant="cyan">{lead.stage}</Badge>
            </div>

            <div className="flex items-center gap-1">
              <span className="text-sm font-medium text-muted-foreground">
                Priority:
              </span>
              <Badge variant="amber">{lead.priority}</Badge>
            </div>

            <div className="flex items-center gap-1">
              <span className="text-sm font-medium text-muted-foreground">
                Website:
              </span>
              <Badge variant="gray">{lead.website}</Badge>
            </div>

            <div className="flex items-center gap-1">
              <span className="text-sm font-medium text-muted-foreground">
                Source:
              </span>
              <Badge variant="blue">{lead.source}</Badge>
            </div>

            <div className="flex items-center gap-1">
              <span className="text-sm font-medium text-muted-foreground">
                Assign To:
              </span>
              <Badge variant="purple">
                {lead.assignee?.trim() ? lead.assignee : "Unassigned"}
              </Badge>
            </div>

            <div className="flex items-center gap-1">
              <span className="text-sm font-medium text-muted-foreground">
                Tags:
              </span>

              {lead.tags.length === 0 ? (
                <span className="text-sm text-muted-foreground">
                  -
                </span>
              ) : (
                <Badge variant="green">
                  {lead.tags[0]}
                </Badge>
              )}
            </div>
          </div>
        </div>

        <div className="shrink-0 rounded-[12px] border border-border bg-muted p-[12px_18px] text-center">
          <div className="text-[28px] font-semibold leading-none text-primary-dark">{lead.score}</div>
          <div className="mt-[2px] text-xs-minus text-muted-foreground">Lead score</div>
          <Badge className="mt-[6px]" variant="active">{lead.scoreLabel}</Badge>
          <div className="mx-auto mt-2 h-[4px] w-[78px] overflow-hidden rounded-full bg-border">
            <div className="h-full rounded-full bg-primary" style={{ width: `${lead.score}%` }} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
"use client";

import { useParams, useRouter } from "next/navigation";
import { format } from "date-fns";
import {
  ArrowLeft,
  ChevronDown,
  ExternalLink,
  Forward,
  Mail,
  MoreVertical,
  Printer,
  Reply,
  Star,
  Trash2,
} from "lucide-react";
import { useEmail, useDeleteEmail } from "@/hooks/use-email";
import { useOrgStore } from "@/stores/org-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function getStatusVariant(status: string): "green" | "red" | "amber" | "gray" {
  switch (status.toLowerCase()) {
    case "sent":    return "green";
    case "failed":  return "red";
    case "pending": return "amber";
    default:        return "gray";
  }
}

function formatEmailDate(value: string | null): string {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return format(date, "EEE, MMM d, yyyy 'at' h:mm a");
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

function stripDisplayName(from: string | null): { name: string; address: string } {
  if (!from) return { name: "Unknown", address: "" };
  // e.g. "CRM <support@foodchow.com>"
  const match = from.match(/^(.*?)\s*<(.+?)>$/);
  if (match) return { name: match[1].trim() || match[2], address: match[2] };
  return { name: from, address: from };
}

export function EmailDetailContainer() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const emailId = params?.id ?? null;
  const activeOrg = useOrgStore((s) => s.activeOrg);
  const orgId = activeOrg?.id ?? "";

  const { data: email, isLoading, isError } = useEmail(orgId, emailId);
  const deleteEmail = useDeleteEmail(orgId);

  const sender = stripDisplayName(email?.from_email ?? null);

  const handleDelete = async () => {
    if (!emailId || !window.confirm("Are you sure you want to delete this email?")) return;
    try {
      await deleteEmail.mutateAsync(emailId);
      router.push("/emails");
    } catch {
      // Error handled by hook
    }
  };

  // ─── Loading skeleton ──────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="flex flex-col gap-0">
        {/* Toolbar */}
        <div className="flex h-14 items-center gap-3 border-b border-slate-200 bg-white px-4">
          <Skeleton className="h-9 w-9 rounded-full" />
          <Skeleton className="h-5 w-48" />
        </div>
        {/* Subject */}
        <div className="border-b border-slate-200 bg-white px-6 py-4">
          <Skeleton className="h-7 w-96" />
        </div>
        {/* Body skeleton */}
        <div className="flex flex-col gap-3 px-6 py-6">
          <Skeleton className="h-20 w-full rounded-lg" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </div>
    );
  }

  if (isError || !email) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
        <Mail className="h-12 w-12 text-slate-300" />
        <p className="text-lg font-semibold text-slate-700">Email not found</p>
        <p className="text-sm text-slate-500">This email may have been deleted or you don't have access.</p>
        <Button variant="outline" onClick={() => router.push("/emails")}>
          <ArrowLeft className="h-4 w-4" />
          Back to Emails
        </Button>
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-col bg-white">

      {/* ── Top toolbar (Gmail-style) ───────────────────────────────────── */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-3">
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push("/emails")}
            aria-label="Back to emails"
            className="rounded-full text-slate-600 hover:bg-slate-100"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Archive" className="rounded-full text-slate-600 hover:bg-slate-100">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
            </svg>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Delete"
            className="rounded-full text-slate-600 hover:bg-red-50 hover:text-red-600"
            onClick={handleDelete}
            disabled={deleteEmail.isPending}
          >
            <Trash2 className="h-5 w-5" />
          </Button>
          {/* <Button variant="ghost" size="icon" aria-label="Print" className="rounded-full text-slate-600 hover:bg-slate-100">
            <Printer className="h-5 w-5" />
          </Button> */}
          {/* <Button variant="ghost" size="icon" aria-label="Open in new tab" className="rounded-full text-slate-600 hover:bg-slate-100">
            <ExternalLink className="h-5 w-5" />
          </Button> */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="More options" className="rounded-full text-slate-600 hover:bg-slate-100">
                <MoreVertical className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-48">
              <DropdownMenuItem>Mark as unread</DropdownMenuItem>
              <DropdownMenuItem>Add star</DropdownMenuItem>
              <DropdownMenuItem className="text-red-600">Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Status badge */}
        {/* <div className="flex items-center gap-2">
          <Badge variant={getStatusVariant(email.status)}>
            {email.status}
          </Badge>
        </div> */}
      </div>

      {/* ── Subject line ────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-4">
        <h1 className="text-xl font-semibold text-slate-900 leading-snug">
          {email.subject || "(No subject)"}
        </h1>
      </div>

      {/* ── Email message card ───────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        <div className="mx-auto max-w-7xl">

          {/* Sender header */}
          <div className="flex items-start gap-3 pb-4">
            {/* Avatar */}
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white">
              {getInitials(sender.name)}
            </div>

            {/* From / To meta */}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="font-semibold text-slate-900">{sender.name}</span>
                {sender.address && (
                  <span className="text-sm text-slate-500">&lt;{sender.address}&gt;</span>
                )}
              </div>

              {/* Collapsible recipients */}
              <RecipientLine label="to" addresses={email.to} />
              {email.cc.length > 0 && <RecipientLine label="cc" addresses={email.cc} />}
              {email.bcc.length > 0 && <RecipientLine label="bcc" addresses={email.bcc} />}
            </div>

            {/* Date + actions */}
            <div className="flex shrink-0 flex-col items-end gap-1">
              <span className="text-sm text-slate-500">
                {formatEmailDate(email.sent_at ?? email.created_at)}
              </span>
              {/* <div className="flex items-center gap-1">
                <button type="button" aria-label="Reply" className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
                  <Reply className="h-4 w-4" />
                </button>
                <button type="button" aria-label="More options" className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
                  <MoreVertical className="h-4 w-4" />
                </button>
              </div> */}
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-slate-100" />

          {/* ── Email HTML body ─────────────────────────────────────────── */}
          <div className="py-6">
            {email.html_body ? (
              <div
                className="prose prose-sm max-w-none text-slate-800 [&_a]:text-blue-600 [&_a]:underline [&_img]:max-w-full [&_p]:my-2 [&_ul]:my-2 [&_ul]:ml-5 [&_ul]:list-disc [&_ol]:my-2 [&_ol]:ml-5 [&_ol]:list-decimal"
                dangerouslySetInnerHTML={{ __html: email.html_body }}
              />
            ) : (
              <pre className="whitespace-pre-wrap font-sans text-sm leading-6 text-slate-800">
                {email.body || "(No content)"}
              </pre>
            )}
          </div>

          {/* ── Failure reason ─────────────────────────────────────────── */}
          {email.failure_reason && (
            <div className="mt-2 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <span className="font-medium">Delivery failed:</span>
              <span>{email.failure_reason}</span>
            </div>
          )}

          {/* ── Reply / Forward bar (Gmail-style bottom bar) ─────────────── */}
          <div className="mt-8 flex gap-3 border-t border-slate-100 pt-6">
            <Button variant="outline" className="gap-2 rounded-full px-5">
              <Reply className="h-4 w-4" />
              Reply
            </Button>
            <Button variant="outline" className="gap-2 rounded-full px-5">
              <Forward className="h-4 w-4" />
              Forward
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Small helper component ───────────────────────────────────────────────────

function RecipientLine({ label, addresses }: { label: string; addresses: string[] }) {
  if (addresses.length === 0) return null;
  return (
    <div className="flex items-center gap-1 text-sm text-slate-500">
      <span className="font-medium text-slate-400">{label}:</span>
      <span className="truncate">{addresses.join(", ")}</span>
      <button type="button" aria-label="Show details" className="ml-0.5 text-slate-400 hover:text-slate-600">
        <ChevronDown className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

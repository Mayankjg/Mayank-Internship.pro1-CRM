"use client";

import { FormEvent, useMemo, useState } from "react";
import { format } from "date-fns";
import { Edit3, Mail, Minimize2, RefreshCw, Search, Send, X } from "lucide-react";
import { toast } from "sonner";
import { useEmails, useSendEmail } from "@/hooks/use-email";
import { useOrgStore } from "@/stores/org-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Pagination from "@/components/shared/pagination";
import { EmptyState, NoResultsState } from "@/components/shared/empty-state";
import type { ListEmailsParams, UIEmail } from "@/types";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type ComposeErrors = Partial<Record<"to" | "cc" | "bcc" | "subject" | "body", string>>;

function parseEmailList(value: string): string[] {
  return value
    .split(/[;,]/)
    .map((email) => email.trim())
    .filter(Boolean);
}

function findInvalidEmail(value: string): string | null {
  const addresses = parseEmailList(value);
  return addresses.find((email) => !EMAIL_REGEX.test(email)) ?? null;
}

function getStatusVariant(status: string): "green" | "red" | "amber" | "gray" {
  switch (status.toLowerCase()) {
    case "sent":
      return "green";
    case "failed":
      return "red";
    case "pending":
      return "amber";
    default:
      return "gray";
  }
}

function formatEmailDate(value: string | null): string {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return format(date, "dd MMM yyyy, hh:mm a");
}

export function EmailModuleContainer() {
  const activeOrg = useOrgStore((state) => state.activeOrg);
  const orgId = activeOrg?.id || "";
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [to, setTo] = useState("");
  const [cc, setCc] = useState("");
  const [bcc, setBcc] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [errors, setErrors] = useState<ComposeErrors>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);

  const listParams = useMemo<ListEmailsParams>(() => {
    const params: ListEmailsParams = { page: currentPage, limit: itemsPerPage };
    if (searchQuery.trim()) params.search = searchQuery.trim();
    return params;
  }, [currentPage, itemsPerPage, searchQuery]);

  const emailsQuery = useEmails(orgId, listParams);
  const sendEmail = useSendEmail(orgId);
  const emails = emailsQuery.data?.emails ?? [];
  const pagination = emailsQuery.data?.pagination;
  const totalItems = pagination?.total ?? emails.length;
  const totalPages = pagination?.total_pages ?? 1;

  const validate = () => {
    const nextErrors: ComposeErrors = {};
    const invalidTo = findInvalidEmail(to);
    const invalidCc = findInvalidEmail(cc);
    const invalidBcc = findInvalidEmail(bcc);

    if (parseEmailList(to).length === 0) nextErrors.to = "Add at least one recipient.";
    else if (invalidTo) nextErrors.to = `Invalid email: ${invalidTo}`;

    if (invalidCc) nextErrors.cc = `Invalid email: ${invalidCc}`;
    if (invalidBcc) nextErrors.bcc = `Invalid email: ${invalidBcc}`;
    if (!subject.trim()) nextErrors.subject = "Subject is required.";
    if (!body.trim()) nextErrors.body = "Message body is required.";

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const resetCompose = () => {
    setTo("");
    setCc("");
    setBcc("");
    setSubject("");
    setBody("");
    setErrors({});
  };

  const openCompose = () => setIsComposeOpen(true);

  const closeCompose = () => {
    setIsComposeOpen(false);
    setErrors({});
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!orgId) {
      toast.error("Select an organization before sending email.");
      return;
    }
    if (!validate()) return;

    try {
      await sendEmail.mutateAsync({
        to: parseEmailList(to),
        cc: parseEmailList(cc),
        bcc: parseEmailList(bcc),
        subject: subject.trim(),
        body: body.trim(),
      });
      resetCompose();
      setIsComposeOpen(false);
    } catch {
      // Hook shows the user-facing error.
    }
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleItemsPerPageChange = (items: number) => {
    setItemsPerPage(items);
    setCurrentPage(1);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Mail className="h-6 w-6 text-gray-900" />
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">Emails</h1>
          </div>
          <p className="mt-1 text-gray-500">Compose messages and review emails sent from the CRM.</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={openCompose}>
            <Edit3 className="h-4 w-4" />
            Compose
          </Button>
          <Button variant="outline" onClick={() => emailsQuery.refetch()} disabled={emailsQuery.isFetching}>
            <RefreshCw className={emailsQuery.isFetching ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
            Refresh
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Sent Emails</h2>
            <p className="text-sm text-slate-500">Latest manual emails sent through the CRM.</p>
          </div>
          <div className="relative w-full sm:w-[320px]">
            <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={searchQuery}
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder="Search subject or recipient"
              className="pl-8"
            />
          </div>
        </div>

        <EmailTable
          emails={emails}
          isLoading={emailsQuery.isLoading || emailsQuery.isFetching}
          searchQuery={searchQuery}
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={handleItemsPerPageChange}
          onCompose={openCompose}
        />
      </div>

      {isComposeOpen && (
        <form
          onSubmit={handleSubmit}
          className="fixed inset-x-3 bottom-3 z-50 flex max-h-[calc(100vh-1.5rem)] flex-col overflow-hidden rounded-t-lg border border-slate-300 bg-white shadow-2xl sm:left-auto sm:right-6 sm:w-[640px]"
        >
          <div className="flex h-11 items-center justify-between bg-slate-800 px-4 text-white">
            <h2 className="text-sm font-semibold">New Message</h2>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={closeCompose}
                className="text-white hover:bg-white/10 hover:text-white"
                aria-label="Minimize compose window"
              >
                <Minimize2 className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={closeCompose}
                className="text-white hover:bg-white/10 hover:text-white"
                aria-label="Close compose window"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-2">
            <ComposeLine label="To" error={errors.to}>
              <Input
                type="text"
                value={to}
                onChange={(event) => setTo(event.target.value)}
                placeholder="customer@example.com"
                aria-invalid={Boolean(errors.to)}
                className="h-9 rounded-none border-0 px-0 shadow-none focus-visible:ring-0"
              />
            </ComposeLine>

            <div className="grid gap-0 sm:grid-cols-2 sm:gap-4">
              <ComposeLine label="CC" error={errors.cc}>
                <Input
                  type="text"
                  value={cc}
                  onChange={(event) => setCc(event.target.value)}
                  placeholder="manager@example.com"
                  aria-invalid={Boolean(errors.cc)}
                  className="h-9 rounded-none border-0 px-0 shadow-none focus-visible:ring-0"
                />
              </ComposeLine>

              <ComposeLine label="BCC" error={errors.bcc}>
                <Input
                  type="text"
                  value={bcc}
                  onChange={(event) => setBcc(event.target.value)}
                  placeholder="archive@example.com"
                  aria-invalid={Boolean(errors.bcc)}
                  className="h-9 rounded-none border-0 px-0 shadow-none focus-visible:ring-0"
                />
              </ComposeLine>
            </div>

            <ComposeLine label="Subject" error={errors.subject}>
              <Input
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                placeholder="Subject"
                aria-invalid={Boolean(errors.subject)}
                className="h-9 rounded-none border-0 px-0 shadow-none focus-visible:ring-0"
              />
            </ComposeLine>

            <div className="pt-3">
              <Label className="sr-only">Message</Label>
              <Textarea
                value={body}
                onChange={(event) => setBody(event.target.value)}
                placeholder="Write your email message here..."
                className="min-h-[260px] resize-none border-0 px-0 shadow-none focus-visible:ring-0"
                aria-invalid={Boolean(errors.body)}
              />
              {errors.body && <p className="mt-1 text-xs text-red-600">{errors.body}</p>}
            </div>
          </div>

          <div className="flex items-center justify-between border-t bg-white px-4 py-3">
            <Button type="submit" disabled={sendEmail.isSending}>
              <Send className="h-4 w-4" />
              {sendEmail.isSending ? "Sending..." : "Send"}
            </Button>
            <Button type="button" variant="ghost" onClick={resetCompose} disabled={sendEmail.isSending}>
              Clear
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

function ComposeLine({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-slate-200 py-1">
      <div className="flex items-center gap-3">
        <Label className="w-14 shrink-0 text-xs font-medium text-slate-500">{label}</Label>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
      {error && <p className="ml-[68px] mt-0.5 text-xs text-red-600">{error}</p>}
    </div>
  );
}

function EmailTable({
  emails,
  isLoading,
  searchQuery,
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  onCompose,
}: {
  emails: UIEmail[];
  isLoading: boolean;
  searchQuery: string;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange: (items: number) => void;
  onCompose: () => void;
}) {
  if (!isLoading && emails.length === 0 && !searchQuery) {
    return (
      <EmptyState
        icon={Mail}
        title="No emails sent yet"
        description="Send your first manual CRM email using the compose button."
        actionLabel="Compose Email"
        onAction={onCompose}
      />
    );
  }

  if (!isLoading && emails.length === 0 && searchQuery) {
    return <NoResultsState searchQuery={searchQuery} entityName="emails" />;
  }

  return (
    <div className="overflow-hidden border border-[#e2e6f0] bg-white shadow-sm">
      <div className="data-table-container">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-center">Subject</TableHead>
              <TableHead className="text-center">To</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-center">Sent At</TableHead>
              <TableHead className="text-center">Failure Reason</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <EmailTableSkeleton />
            ) : (
              emails.map((email) => <EmailTableRow key={email.id} email={email} />)
            )}
          </TableBody>
        </Table>
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        itemsPerPage={itemsPerPage}
        onPageChange={onPageChange}
        onItemsPerPageChange={onItemsPerPageChange}
      />
    </div>
  );
}

function EmailTableRow({ email }: { email: UIEmail }) {
  return (
    <TableRow>
      <TableCell className="max-w-[340px]">
        <div className="truncate text-sm font-medium text-slate-900">{email.subject || "(No subject)"}</div>
        {email.body && <div className="mt-1 line-clamp-1 text-xs text-slate-500">{email.body}</div>}
      </TableCell>
      <TableCell className="max-w-[280px] text-center text-sm text-slate-600">
        <span className="line-clamp-2">{email.to.join(", ") || "-"}</span>
      </TableCell>
      <TableCell className="text-center">
        <Badge variant={getStatusVariant(email.status)}>{email.status}</Badge>
      </TableCell>
      <TableCell className="text-center text-sm text-slate-600">
        {formatEmailDate(email.sent_at ?? email.created_at)}
      </TableCell>
      <TableCell className="max-w-[260px] text-center text-sm text-slate-600">
        <span className="line-clamp-2">{email.failure_reason || "-"}</span>
      </TableCell>
    </TableRow>
  );
}

function EmailTableSkeleton() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, index) => (
        <TableRow key={index}>
          <TableCell><Skeleton className="h-8 w-64" /></TableCell>
          <TableCell><Skeleton className="mx-auto h-8 w-48" /></TableCell>
          <TableCell><Skeleton className="mx-auto h-6 w-20" /></TableCell>
          <TableCell><Skeleton className="mx-auto h-8 w-36" /></TableCell>
          <TableCell><Skeleton className="mx-auto h-8 w-40" /></TableCell>
        </TableRow>
      ))}
    </>
  );
}

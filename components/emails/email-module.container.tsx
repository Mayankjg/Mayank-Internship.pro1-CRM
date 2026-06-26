"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Edit3, Mail, RefreshCw, Search } from "lucide-react";
import { useEmails } from "@/hooks/use-email";
import { useOrgStore } from "@/stores/org-store";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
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
import { EmailComposeModal } from "./email-compose-modal";

// ─── Helpers ──────────────────────────────────────────────────────────────────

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
  return format(date, "dd MMM yyyy, hh:mm a");
}

// ─── Main Container ───────────────────────────────────────────────────────────

export function EmailModuleContainer() {
  const activeOrg = useOrgStore((state) => state.activeOrg);
  const orgId = activeOrg?.id || "";

  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [activeTab, setActiveTab] = useState<"inbox" | "sent">("inbox");
  const [itemsPerPage, setItemsPerPage] = useState(25);

  const listParams = useMemo<ListEmailsParams>(() => {
    const params: ListEmailsParams = { page: currentPage, limit: itemsPerPage, folder: activeTab };
    if (searchQuery.trim()) params.search = searchQuery.trim();
    return params;
  }, [currentPage, itemsPerPage, searchQuery, activeTab]);

  const emailsQuery = useEmails(orgId, listParams);
  const emails = emailsQuery.data?.emails ?? [];
  const pagination = emailsQuery.data?.pagination;
  const totalItems = pagination?.total ?? emails.length;
  const totalPages = pagination?.total_pages ?? 1;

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
      {/* ── Page header ──────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Mail className="h-6 w-6 text-gray-900" />
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">Emails</h1>
          </div>
          <p className="mt-1 text-gray-500">Compose messages and review emails sent from the CRM.</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setIsComposeOpen(true)}>
            <Edit3 className="h-4 w-4" />
            Compose
          </Button>
          <Button variant="outline" onClick={() => emailsQuery.refetch()} disabled={emailsQuery.isFetching}>
            <RefreshCw className={emailsQuery.isFetching ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
            Refresh
          </Button>
        </div>
      </div>

      {/* ── Inbox / Sent tabs + search ────────────────────────────────────── */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Tabs
            value={activeTab}
            onValueChange={(v) => { setActiveTab(v as "inbox" | "sent"); setCurrentPage(1); }}
            className="w-full sm:w-[400px]"
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="inbox">Inbox</TabsTrigger>
              <TabsTrigger value="sent">Sent</TabsTrigger>
            </TabsList>
          </Tabs>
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
          activeTab={activeTab}
          isLoading={emailsQuery.isLoading || emailsQuery.isFetching}
          searchQuery={searchQuery}
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={handleItemsPerPageChange}
          onCompose={() => setIsComposeOpen(true)}
        />
      </div>

      {/* ── Compose modal ────────────────────────────────────────────────── */}
      <EmailComposeModal
        isOpen={isComposeOpen}
        onClose={() => setIsComposeOpen(false)}
      />
    </div>
  );
}

// ─── Email table ──────────────────────────────────────────────────────────────

function EmailTable({
  emails,
  activeTab,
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
  activeTab: "inbox" | "sent";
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
        title={activeTab === "inbox" ? "Inbox is empty" : "No emails sent yet"}
        description={
          activeTab === "inbox"
            ? "You haven't received any emails yet."
            : "Send your first manual CRM email using the compose button."
        }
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
              <TableHead className="text-center">{activeTab === "inbox" ? "From" : "To"}</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-center">{activeTab === "inbox" ? "Received At" : "Sent At"}</TableHead>
              <TableHead className="text-center">Failure Reason</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <EmailTableSkeleton />
            ) : (
              emails.map((email) => (
                <EmailTableRow key={email.id} email={email} activeTab={activeTab} />
              ))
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

// ─── Email table row ──────────────────────────────────────────────────────────

function EmailTableRow({ email, activeTab }: { email: UIEmail; activeTab: "inbox" | "sent" }) {
  const router = useRouter();

  const handleRowClick = (event: React.MouseEvent) => {
    if (event.ctrlKey || event.metaKey) {
      window.open(`/emails/${email.id}`, "_blank");
    } else {
      router.push(`/emails/${email.id}`);
    }
  };

  return (
    <TableRow onClick={handleRowClick} className="cursor-pointer hover:bg-slate-50">
      <TableCell className="max-w-[340px]">
        <div className="truncate text-sm font-medium text-slate-900">{email.subject || "(No subject)"}</div>
        {email.body && (
          <div className="mt-1 line-clamp-1 text-xs text-slate-500">{email.body}</div>
        )}
      </TableCell>
      <TableCell className="max-w-[280px] text-center text-sm text-slate-600">
        <span className="line-clamp-2">
          {activeTab === "inbox" ? (email.from_email || "-") : (email.to.join(", ") || "-")}
        </span>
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

// ─── Skeleton ─────────────────────────────────────────────────────────────────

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

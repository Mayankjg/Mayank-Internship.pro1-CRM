import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { emailService } from "@/services/email-service";
import type { ListEmailsParams, SendEmailPayload } from "@/types";
import { toUIEmail } from "@/types";
import { getUserFriendlyError } from "@/lib/errors";

export const emailKeys = {
  all: (orgId: string) => ["emails", orgId] as const,
  lists: (orgId: string) => ["emails", orgId, "list"] as const,
  detail: (orgId: string, emailId: string) => ["emails", orgId, "detail", emailId] as const,
};

function toApiError(message: string | undefined, fallback: string): Error {
  const error = new Error(message ?? fallback) as Error & {
    response: { status: number; data: { success: false; message: string } };
  };
  error.response = {
    status: 400,
    data: { success: false, message: message ?? fallback },
  };
  return error;
}

export function useEmails(orgId: string, params?: ListEmailsParams) {
  return useQuery({
    queryKey: [...emailKeys.lists(orgId), params] as const,
    queryFn: () => emailService.list(orgId, params).then((res) => res.data),
    enabled: !!orgId,
    placeholderData: keepPreviousData,
    staleTime: 30 * 1000,
    select: (response) => {
      if (!response.success || !response.data) {
        return { emails: [], pagination: null };
      }

      const emails = response.data.mails ?? response.data.emails ?? response.data.rows ?? [];
      return {
        emails: emails.map(toUIEmail),
        pagination: response.data.pagination ?? null,
      };
    },
  });
}

export function useEmail(orgId: string, emailId: string | null) {
  return useQuery({
    queryKey: emailId ? emailKeys.detail(orgId, emailId) : ["emails", orgId, "detail", null],
    queryFn: () => emailService.getById(orgId, emailId!).then((res) => res.data),
    enabled: !!orgId && !!emailId,
    staleTime: 60 * 1000,
    select: (response) => {
      if (!response.success || !response.data) return null;
      const item = response.data.mail ?? response.data.email;
      return item ? toUIEmail(item) : null;
    },
  });
}

export function useSendEmail(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: SendEmailPayload) => {
      const res = await emailService.send(orgId, payload);
      if (!res.data.success) {
        throw toApiError(res.data.message, "Failed to send email");
      }
      return res.data;
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: emailKeys.lists(orgId) });
      toast.success(response.message ?? "Email sent successfully.");
    },
    onError: (error) => {
      toast.error(getUserFriendlyError(error, "sendEmail"));
    },
  });

  return { ...mutation, isSending: mutation.isPending };
}

export function useDeleteEmail(orgId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (emailId: string) => {
      const res = await emailService.delete(orgId, emailId);
      if (res.data && !res.data.success && "message" in res.data) {
        throw toApiError(res.data.message as string, "Failed to delete email");
      }
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: emailKeys.lists(orgId) });
      toast.success("Email deleted successfully.");
    },
    onError: (error) => {
      toast.error(getUserFriendlyError(error, "deleteEmail"));
    },
  });
}



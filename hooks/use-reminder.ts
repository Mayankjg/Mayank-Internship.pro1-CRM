import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { reminderService } from "@/services/reminder-service";
import { toUILeadReminder } from "@/types";
import { getUserFriendlyError } from "@/lib/errors";
import { leadKeys } from "@/hooks/use-lead";

/* =========================
   useMarkReminderDone
   PATCH /v1/organizations/:orgId/reminders/:reminderId/done
   Org-level — no request body.
   Pass leadId to invalidate the correct lead detail cache after marking done.
========================= */

export function useMarkReminderDone(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({
      reminderId,
      leadId,
    }: {
      reminderId: string;
      leadId:     string;
    }) => {
      const res = await reminderService.markDone(orgId, reminderId);

      if (!res.data.success) {
        const error: any = new Error(
          res.data.message ?? "Failed to mark reminder as done"
        );
        error.response = { status: 400, data: { success: false, message: res.data.message } };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response, variables) => {
      // Invalidate lead detail so reminders list refreshes
      queryClient.invalidateQueries({
        queryKey: leadKeys.detail(orgId, variables.leadId),
      });
      toast.success(response.message ?? "Reminder marked as done.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "markReminderDone"));
    },
  });

  return {
    ...mutation,
    completedReminder: mutation.data
      ? toUILeadReminder(mutation.data.data.reminder)
      : null,
    isMarking: mutation.isPending,
  };
}
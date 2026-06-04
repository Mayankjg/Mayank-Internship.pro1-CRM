import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { taskService } from "@/services/task-service";
import { getUserFriendlyError } from "@/lib/errors";
import { leadKeys } from "@/hooks/use-lead";

/* =========================
   useMarkTaskDone
   PATCH /v1/organizations/:orgId/tasks/:taskId/done
   Org-level — no request body.
   Pass leadId to invalidate the correct lead detail cache after marking done.
========================= */

export function useMarkTaskDone(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({
      taskId,
      leadId,
    }: {
      taskId: string;
      leadId: string;
    }) => {
      const res = await taskService.markDone(orgId, taskId);

      if (!res.data.success) {
        const error: any = new Error(
          res.data.message ?? "Failed to mark task as done"
        );
        error.response = { status: 400, data: { success: false, message: res.data.message } };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response, variables) => {
      // Invalidate lead detail so tasks list refreshes
      queryClient.invalidateQueries({
        queryKey: leadKeys.detail(orgId, variables.leadId),
      });
      toast.success(response.message ?? "Task marked as done.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "markTaskDone"));
    },
  });

  return {
    ...mutation,
    isMarking: mutation.isPending,
  };
}
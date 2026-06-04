import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type { MarkReminderDoneData } from "@/types";

// Typed response aliases
export type MarkReminderDoneResponse = ApiResponse<MarkReminderDoneData>;

export const reminderService = {
  // PATCH /v1/organizations/:orgId/reminders/:reminderId/done
  // No request body — marks reminder as completed
  markDone: (orgId: string, reminderId: string) =>
    api.patch<MarkReminderDoneResponse>(
      API_ENDPOINTS.REMINDERS.MARK_DONE(orgId, reminderId)
    ),
};
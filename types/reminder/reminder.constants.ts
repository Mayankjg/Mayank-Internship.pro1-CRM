export const REMINDER_STATUS = {
  PENDING:   "pending",
  COMPLETED: "completed",
} as const;

export type ReminderStatus = (typeof REMINDER_STATUS)[keyof typeof REMINDER_STATUS];
export type NotificationType =
  | "task_due"
  | "task_created"
  | "reminder_due"
  | "lead_assigned"
  | (string & {});

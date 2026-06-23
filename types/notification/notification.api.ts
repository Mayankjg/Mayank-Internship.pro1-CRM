export interface Notification {
  id: string;
  userId: string;
  type: "lead_assigned";
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}
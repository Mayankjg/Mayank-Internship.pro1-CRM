// GET /v1/organizations/:orgId/notifications

export interface ListNotificationsParams {
  page?:        number;
  limit?:       number;
  unread_only?: boolean;
  type?:        string;
}

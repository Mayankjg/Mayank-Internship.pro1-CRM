export const API_ENDPOINTS = {
  AUTH: {
    LOGIN:          "/api/v1/auth/login",
    LOGOUT:         "/api/v1/auth/logout",
    REGISTER:       "/api/v1/auth/register",
    REFRESH:        "/api/v1/auth/refresh",
    ME:             "/api/v1/auth/me",
    FORGOT_PASSWORD:"/api/v1/auth/forgot-password",
    VERIFY_OTP:     "/api/v1/auth/verify-otp",
    RESET_PASSWORD: "/api/v1/auth/reset-password",
  },

  ORGANIZATIONS: {
    CREATE: "/api/v1/organizations/",        
    MINE:   "/api/v1/organizations/mine",       
    BY_ID:  (id: string) => `/api/v1/organizations/${id}`, 
  },

  INVITE: {
    LIST_CODES:  (orgId: string) => `/api/v1/organizations/${orgId}/teams/invite/codes`,
    SEND_EMAIL:  (orgId: string) => `/api/v1/organizations/${orgId}/teams/invite/email`,
    CREATE_CODE: (orgId: string) => `/api/v1/organizations/${orgId}/teams/invite/code`,
    LIST_EMAILS: (orgId: string) => `/api/v1/organizations/${orgId}/teams/invite/email`,
    // global — unchanged
    JOIN_BY_CODE:  "/api/v1/organizations/join/code",
    JOIN_BY_EMAIL: "/api/v1/organizations/join/email",
  },

  MEMBERS: {
    LIST: (orgId: string) => `/api/v1/organizations/${orgId}/teams`,
  },

  ROLES: {
    LIST:        (orgId: string) => `/api/v1/organizations/${orgId}/roles`,
    CREATE:      (orgId: string) => `/api/v1/organizations/${orgId}/roles`,
    BY_ID:       (orgId: string, roleId: string) => `/api/v1/organizations/${orgId}/roles/${roleId}`,
    PERMISSIONS: (orgId: string) => `/api/v1/organizations/${orgId}/roles/permissions`,
  },

  LEADS: {
    LIST:       (orgId: string) => `/api/v1/organizations/${orgId}/leads`,
    CREATE:     (orgId: string) => `/api/v1/organizations/${orgId}/leads`,
    BY_ID:      (orgId: string, id: string) => `/api/v1/organizations/${orgId}/leads/${id}`,
    UPDATE:     (orgId: string, id: string) => `/api/v1/organizations/${orgId}/leads/${id}`,
    STATUS:     (orgId: string, leadId: string) => `/api/v1/organizations/${orgId}/leads/${leadId}/status`,
    VOID:       (orgId: string, leadId: string) => `/api/v1/organizations/${orgId}/leads/${leadId}/void`,
    RESTORE:    (orgId: string, leadId: string) => `/api/v1/organizations/${orgId}/leads/${leadId}/restore`,
    DELETE:     (orgId: string, leadId: string) => `/api/v1/organizations/${orgId}/leads/${leadId}`,
    ACTIVITIES: (orgId: string, id: string) => `/api/v1/organizations/${orgId}/leads/${id}/activities`,
    NOTES:      (orgId: string, leadId: string) => `/api/v1/organizations/${orgId}/leads/${leadId}/notes`,
    ADD_PRODUCT:    (orgId: string, leadId: string) => `/api/v1/organizations/${orgId}/leads/${leadId}/products`,
    REMOVE_PRODUCT: (orgId: string, leadId: string, productId: string) => `/api/v1/organizations/${orgId}/leads/${leadId}/products/${productId}`,
    ADD_TAG:    (orgId: string, leadId: string) => `/api/v1/organizations/${orgId}/lead/${leadId}/tags`,
    REMOVE_TAG: (orgId: string, leadId: string, tagId: string) => `/api/v1/organizations/${orgId}/lead/${leadId}/tags/${tagId}`,
    BULK:       (orgId: string) => `/api/v1/organizations/${orgId}/leads/bulk`,
    REMINDERS:  (orgId: string, leadId: string) => `/api/v1/organizations/${orgId}/leads/${leadId}/reminders`,
    TASKS:      (orgId: string, leadId: string) => `/api/v1/organizations/${orgId}/leads/${leadId}/tasks`
  },

  CONTACTS: {
    LIST:   (orgId: string) => `/api/v1/organizations/${orgId}/contacts`,
    CREATE: (orgId: string) => `/api/v1/organizations/${orgId}/contacts`,
    BY_ID:  (orgId: string, id: string) => `/api/v1/organizations/${orgId}/contacts/${id}`,
    UPDATE: (orgId: string, id: string) => `/api/v1/organizations/${orgId}/contacts/${id}`,
    DELETE: (orgId: string, id: string) => `/api/v1/organizations/${orgId}/contacts/${id}`,
  },

  CATEGORIES: {
    LIST:    (orgId: string) => `/api/v1/organizations/${orgId}/categories`,
    CREATE:  (orgId: string) => `/api/v1/organizations/${orgId}/categories`,
    BY_ID:   (orgId: string, id: string) => `/api/v1/organizations/${orgId}/categories/${id}`,
    UPDATE:  (orgId: string, id: string) => `/api/v1/organizations/${orgId}/categories/${id}`,
    DELETE:  (orgId: string, id: string) => `/api/v1/organizations/${orgId}/categories/${id}`,
  },

  PRODUCTS: {
    LIST:   (orgId: string) => `/api/v1/organizations/${orgId}/products`,
    CREATE: (orgId: string) => `/api/v1/organizations/${orgId}/products`,
    BY_ID:  (orgId: string, id: string) => `/api/v1/organizations/${orgId}/products/${id}`,
    UPDATE: (orgId: string, id: string) => `/api/v1/organizations/${orgId}/products/${id}`,
    DELETE: (orgId: string, id: string) => `/api/v1/organizations/${orgId}/products/${id}`,
  },

  TAGS: {
    LIST:      (orgId: string) => `/api/v1/organizations/${orgId}/tags/`,
    CREATE:    (orgId: string) => `/api/v1/organizations/${orgId}/tags/`,
    GET_BY_ID: (orgId: string, tagId: string) => `/api/v1/organizations/${orgId}/tags/${tagId}/`,
    UPDATE:    (orgId: string, tagId: string) => `/api/v1/organizations/${orgId}/tags/${tagId}/`,
    DELETE:    (orgId: string, tagId: string) => `/api/v1/organizations/${orgId}/tags/${tagId}/`,
  },

  REMINDERS: {
    LIST:      (orgId: string) => `/api/v1/organizations/${orgId}/reminders`,
    CREATE:    (orgId: string) => `/api/v1/organizations/${orgId}/reminders`,                                           // added
    BY_LEAD:   (orgId: string, leadId: string) => `/api/v1/organizations/${orgId}/leads/${leadId}/reminders`,           // GET + POST lead-scoped
    BY_ID:     (orgId: string, reminderId: string) => `/api/v1/organizations/${orgId}/reminders/${reminderId}`,
    UPDATE:    (orgId: string, reminderId: string) => `/api/v1/organizations/${orgId}/reminders/${reminderId}`,
    DELETE:    (orgId: string, reminderId: string) => `/api/v1/organizations/${orgId}/reminders/${reminderId}`,
    MARK_DONE: (orgId: string, reminderId: string) => `/api/v1/organizations/${orgId}/reminders/${reminderId}/done`,
    REOPEN:    (orgId: string, reminderId: string) => `/api/v1/organizations/${orgId}/reminders/${reminderId}/reopen`,
  },
 
  TASKS: {
    // Org-wide — not scoped to a lead
    LIST:      (orgId: string) => `/api/v1/organizations/${orgId}/tasks`,                                               // GET all tasks in org
    CREATE:    (orgId: string) => `/api/v1/organizations/${orgId}/tasks`,                                               // POST org-level create (added)
    // Lead-scoped — use for listing tasks under a specific lead
    BY_LEAD:   (orgId: string, leadId: string) => `/api/v1/organizations/${orgId}/leads/${leadId}/tasks`,               // GET lead-scoped list
    // Task-level operations
    BY_ID:     (orgId: string, taskId: string) => `/api/v1/organizations/${orgId}/tasks/${taskId}`,
    UPDATE:    (orgId: string, taskId: string) => `/api/v1/organizations/${orgId}/tasks/${taskId}`,
    DELETE:    (orgId: string, taskId: string) => `/api/v1/organizations/${orgId}/tasks/${taskId}`,
    MARK_DONE: (orgId: string, taskId: string) => `/api/v1/organizations/${orgId}/tasks/${taskId}/done`,
    REOPEN:    (orgId: string, taskId: string) => `/api/v1/organizations/${orgId}/tasks/${taskId}/reopen`,
  },
 
  DEALS: {
    LIST:    (orgId: string) => `/api/v1/organizations/${orgId}/deals`,
    CREATE:  (orgId: string) => `/api/v1/organizations/${orgId}/deals`,
    BY_ID:   (orgId: string, dealId: string) => `/api/v1/organizations/${orgId}/deals/${dealId}`,
    UPDATE:  (orgId: string, dealId: string) => `/api/v1/organizations/${orgId}/deals/${dealId}`,
    STAGE:   (orgId: string, dealId: string) => `/api/v1/organizations/${orgId}/deals/${dealId}/stage`,
    DELETE:  (orgId: string, dealId: string) => `/api/v1/organizations/${orgId}/deals/${dealId}`,
  },
  
} as const;

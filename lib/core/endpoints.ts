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
    CREATE: "/api/v1/organizations",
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

  TEAMS: {
    GET_ORG_MEMBERS:    (orgId: string) => `/api/v1/organizations/${orgId}/teams`,
    GET_TREE:           (orgId: string) => `/api/v1/organizations/${orgId}/teams/tree`,
    GET_UNITS:          (orgId: string) => `/api/v1/organizations/${orgId}/teams/units`,
    CREATE_UNIT:        (orgId: string) => `/api/v1/organizations/${orgId}/teams/units`,
    UPDATE_UNIT:        (orgId: string, unitId: string) => `/api/v1/organizations/${orgId}/teams/units/${unitId}`,
    MOVE_UNIT:          (orgId: string, unitId: string) => `/api/v1/organizations/${orgId}/teams/units/${unitId}/move`,
    DELETE_UNIT:        (orgId: string, unitId: string) => `/api/v1/organizations/${orgId}/teams/units/${unitId}`,
    GET_UNIT_MEMBERS:   (orgId: string, unitId: string) => `/api/v1/organizations/${orgId}/teams/units/${unitId}/members`,
    ASSIGN_UNIT_MEMBER: (orgId: string, unitId: string) => `/api/v1/organizations/${orgId}/teams/units/${unitId}/members`,
    REMOVE_UNIT_MEMBER: (orgId: string, unitId: string, userId: string) => `/api/v1/organizations/${orgId}/teams/units/${unitId}/members/${userId}`,
    CHANGE_MEMBER_ROLE:   (orgId: string, teamMemberId: string) => `/api/v1/organizations/${orgId}/teams/${teamMemberId}/role`,
    CHANGE_MEMBER_STATUS: (orgId: string, teamMemberId: string) => `/api/v1/organizations/${orgId}/teams/${teamMemberId}/status`,
    DELETE_MEMBER:        (orgId: string, teamMemberId: string) => `/api/v1/organizations/${orgId}/teams/${teamMemberId}`,
  },

  ROLES: {
    LIST:        (orgId: string) => `/api/v1/organizations/${orgId}/roles`,
    CREATE:      (orgId: string) => `/api/v1/organizations/${orgId}/roles`,
    BY_ID:       (orgId: string, roleId: string) => `/api/v1/organizations/${orgId}/roles/${roleId}`,
    UPDATE:       (orgId: string, roleId: string) => `/api/v1/organizations/${orgId}/roles/${roleId}//permissions`,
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
    PRODUCTS:    (orgId: string, leadId: string) => `/api/v1/organizations/${orgId}/leads/${leadId}/products`,
    ADD_PRODUCT:    (orgId: string, leadId: string) => `/api/v1/organizations/${orgId}/leads/${leadId}/products`,
    REMOVE_PRODUCT: (orgId: string, leadId: string, productId: string) => `/api/v1/organizations/${orgId}/leads/${leadId}/products/${productId}`,
    TAGS:       (orgId: string, leadId: string) => `/api/v1/organizations/${orgId}/lead/${leadId}/tags`,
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
    BY_ID:     (orgId: string, tagId: string) => `/api/v1/organizations/${orgId}/tags/${tagId}/`,
    UPDATE:    (orgId: string, tagId: string) => `/api/v1/organizations/${orgId}/tags/${tagId}/`,
    DELETE:    (orgId: string, tagId: string) => `/api/v1/organizations/${orgId}/tags/${tagId}/`,
  },

  REMINDERS: {
    LIST:      (orgId: string) => `/api/v1/organizations/${orgId}/reminders`,
    CREATE:    (orgId: string) => `/api/v1/organizations/${orgId}/reminders`,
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
    ACTIVITIES: (orgId: string, id: string) => `/api/v1/organizations/${orgId}/deals/${id}/activities`,
    NOTES:      (orgId: string, dealId: string) => `/api/v1/organizations/${orgId}/deals/${dealId}/notes`,
    ADD_PRODUCT:    (orgId: string, dealId: string) => `/api/v1/organizations/${orgId}/deals/${dealId}/products`,
    REMOVE_PRODUCT: (orgId: string, dealId: string, productId: string) => `/api/v1/organizations/${orgId}/deals/${dealId}/products/${productId}`,
    TAGS: (orgId: string, dealId: string) =>`/api/v1/organizations/${orgId}/deals/${dealId}/tags`,
    ADD_TAG:    (orgId: string, dealId: string) => `/api/v1/organizations/${orgId}/deals/${dealId}/tags`,
    REMOVE_TAG: (orgId: string, dealId: string, tagId: string) => `/api/v1/organizations/${orgId}/deals/${dealId}/tags/${tagId}`,
    REMINDERS:  (orgId: string, dealId: string) => `/api/v1/organizations/${orgId}/deals/${dealId}/reminders`,
    TASKS:      (orgId: string, dealId: string) => `/api/v1/organizations/${orgId}/deals/${dealId}/tasks`
  },

  PIPELINES: {
    LIST:   (orgId: string) => `/api/v1/organizations/${orgId}/pipelines`,
    CREATE: (orgId: string) => `/api/v1/organizations/${orgId}/pipelines`,
    BY_ID:  (orgId: string, pipelineId: string) => `/api/v1/organizations/${orgId}/pipelines/${pipelineId}`,
    UPDATE: (orgId: string, pipelineId: string) => `/api/v1/organizations/${orgId}/pipelines/${pipelineId}`,
    DELETE: (orgId: string, pipelineId: string) => `/api/v1/organizations/${orgId}/pipelines/${pipelineId}`,
    STAGES: {
      LIST:         (orgId: string, pipelineId: string) => `/api/v1/organizations/${orgId}/pipelines/${pipelineId}/stages`,
      CREATE:       (orgId: string, pipelineId: string) => `/api/v1/organizations/${orgId}/pipelines/${pipelineId}/stages`,
      UPDATE:       (orgId: string, pipelineId: string, stageId: string) => `/api/v1/organizations/${orgId}/pipelines/${pipelineId}/stages/${stageId}`,
      DELETE:       (orgId: string, pipelineId: string, stageId: string) => `/api/v1/organizations/${orgId}/pipelines/${pipelineId}/stages/${stageId}`,
      BATCH_UPDATE: (orgId: string, pipelineId: string) => `/api/v1/organizations/${orgId}/pipelines/${pipelineId}/stages/batch`,
    },
    DEALS: {
      LIST:   (orgId: string, pipelineId: string) => `/api/v1/organizations/${orgId}/pipelines/${pipelineId}/deals`,
      CREATE: (orgId: string, pipelineId: string) => `/api/v1/organizations/${orgId}/pipelines/${pipelineId}/deals`,
    },
  },
  
} as const;

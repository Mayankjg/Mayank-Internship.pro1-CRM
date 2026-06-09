import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type {
  SendEmailInvitePayload,
  CreateInviteCodePayload,
  JoinByCodePayload,
  JoinByEmailPayload,
  ListInviteCodesData,
  ListEmailInvitesData,
  SendEmailInviteData,
  CreateInviteCodeData,
  JoinByCodeData,
  JoinByEmailData,
} from "@/types";

// Re-export payloads so hooks import from the service layer only
export type {
  SendEmailInvitePayload,
  CreateInviteCodePayload,
  JoinByCodePayload,
  JoinByEmailPayload,
};

// Typed response aliases
export type ListInviteCodesResponse  = ApiResponse<ListInviteCodesData>;
export type ListEmailInvitesResponse = ApiResponse<ListEmailInvitesData>;
export type SendEmailInviteResponse  = ApiResponse<SendEmailInviteData>;
export type CreateInviteCodeResponse = ApiResponse<CreateInviteCodeData>;
export type JoinByCodeResponse       = ApiResponse<JoinByCodeData>;
export type JoinByEmailResponse      = ApiResponse<JoinByEmailData>;

export const inviteService = {
  // GET /v1/organizations/:orgId/invite/codes
  // res.data → { success, data: { codes[] } }
  listCodes: (orgId: string) =>
    api.get<ListInviteCodesResponse>(API_ENDPOINTS.INVITE.LIST_CODES(orgId)),

  // GET /v1/organizations/:orgId/invite/email
  // res.data → { success, data: { invites[] } }
  listEmails: (orgId: string) =>
    api.get<ListEmailInvitesResponse>(API_ENDPOINTS.INVITE.LIST_EMAILS(orgId)),

  // POST /v1/organizations/:orgId/invite/email
  // res.data → { success, message, data: { email, expires_at } }
  sendEmailInvite: (orgId: string, payload: SendEmailInvitePayload) =>
    api.post<SendEmailInviteResponse>(API_ENDPOINTS.INVITE.SEND_EMAIL(orgId), payload),

  // POST /v1/organizations/:orgId/invite/code
  // res.data → { success, message, data: { code, role, expiresAt } }
  createCode: (orgId: string, payload: CreateInviteCodePayload) =>
    api.post<CreateInviteCodeResponse>(API_ENDPOINTS.INVITE.CREATE_CODE(orgId), payload),

  // POST /v1/organizations/join/code  — NO orgId
  // res.data → { success, message, data: { organization } }
  joinByCode: (payload: JoinByCodePayload) =>
    api.post<JoinByCodeResponse>(API_ENDPOINTS.INVITE.JOIN_BY_CODE, payload),

  // POST /v1/organizations/join/email  — NO orgId
  // res.data → { success, message, data: { organization } }
  joinByEmail: (payload: JoinByEmailPayload) =>
    api.post<JoinByEmailResponse>(API_ENDPOINTS.INVITE.JOIN_BY_EMAIL, payload),
};
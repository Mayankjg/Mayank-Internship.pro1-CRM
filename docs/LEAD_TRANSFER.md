# Lead Transfer

This document explains how lead transfer/assignment currently works in the frontend code.

## Meaning

In this codebase, lead transfer means changing the lead `assigned_to` user.

There are two flows:

1. Single lead transfer from the lead table row assignee dropdown.
2. Bulk lead transfer from the toolbar `Assign` action after selecting leads.

Both flows assign leads to organization members. They do not use the team unit tree directly.

## Team Member Source

Team members are loaded from the organization members API.

Endpoint:

```txt
GET /api/v1/organizations/:orgId/members
```

Code path:

```txt
components/leads/containers/use-lead-list-display-data.ts
  -> useMembers(orgId)

hooks/use-member.ts
  -> memberService.list(orgId)

services/member-service.ts
  -> API_ENDPOINTS.TEAMS.GET_ORG_MEMBERS(orgId)
```

The lead UI maps members to this simple shape:

```ts
{
  id: member.user.id,
  name: member.user.name,
  role: member.role.name,
}
```

Important: the assignment value sent to the lead API is the user id, not the membership id and not the team unit id.

## Single Lead Transfer

Single transfer happens from the assignee dropdown in the lead row.

UI path:

```txt
LeadListContainer
  -> useLeadListDisplayData gets teamMembers
  -> useLeadRowActions exposes handleAssignLead
  -> LeadTablePresenter
  -> LeadRowPresenter
  -> LeadAssignDropdownPresenter
```

Code references:

```txt
components/leads/containers/lead-list.container.tsx
components/leads/containers/use-lead-row-actions.ts
components/leads/presenters/lead-table.presenter.tsx
components/leads/presenters/lead-row.presenter.tsx
components/leads/presenters/lead-assign-dropdown.presenter.tsx
```

Request used by single transfer:

```txt
PATCH /api/v1/organizations/:orgId/leads/:id
```

Payload when assigning to a user:

```json
{
  "assigned_to": "USER_ID"
}
```

Current code:

```ts
updateLead.mutateAsync({
  id: leadId,
  payload: { assigned_to: memberId ?? undefined },
});
```

Note: when `memberId` is `null`, this sends `undefined`, so it may not unassign the lead. If the backend expects unassign, the payload should send:

```json
{
  "assigned_to": null
}
```

That means the single-transfer code may need to become:

```ts
payload: { assigned_to: memberId }
```

and the update lead schema/type must allow `null`.

## Bulk Lead Transfer

Bulk transfer happens from the lead toolbar after selecting one or more leads.

UI path:

```txt
LeadListContainer
  -> useLeadBulkActions
  -> useLeadBulkDialogProps
  -> BulkAssignDialogPresenter
```

Code references:

```txt
components/leads/containers/lead-list.container.tsx
components/leads/containers/use-lead-bulk-actions.ts
components/leads/containers/use-lead-bulk-dialog-props.ts
components/leads/presenters/bulk-assign-dialog.presenter.tsx
```

Request used by bulk transfer:

```txt
POST /api/v1/organizations/:orgId/leads/bulk
```

Payload when assigning selected leads:

```json
{
  "lead_ids": ["LEAD_ID_1", "LEAD_ID_2"],
  "action": "assign",
  "assigned_to": "USER_ID"
}
```

Payload when unassigning selected leads:

```json
{
  "lead_ids": ["LEAD_ID_1", "LEAD_ID_2"],
  "action": "assign",
  "assigned_to": null
}
```

The bulk flow already supports `null` for unassign.

Schema:

```txt
types/lead/lead.schema.ts
  bulkLeadAssignPayloadSchema
```

Current schema:

```ts
assigned_to: z.string().nullable()
```

## Service And Hook Layer

Lead service owns the API calls:

```txt
services/lead-service.ts
```

Relevant methods:

```ts
update(orgId, id, payload)
bulk(orgId, payload)
```

Hooks own validation, mutation state, cache invalidation, and toast messages:

```txt
hooks/use-lead.ts
```

Relevant hooks:

```ts
useUpdateLead(orgId, id?)
useBulkLeadAction(orgId)
```

`useBulkLeadAction` invalidates the lead list after success:

```ts
queryClient.invalidateQueries({ queryKey: leadKeys.lists(orgId) });
```

Single transfer uses `useUpdateLead`, so update lead invalidation controls whether the row refreshes after assignment.

## Team Management Difference

Team management has separate APIs for team units, assigning members to team units, changing member role, deleting membership, etc.

Those are not the lead transfer APIs.

Team APIs live here:

```txt
services/team-service.ts
hooks/use-team.ts
types/team/*
```

Lead transfer only needs the organization member list so the user can choose who receives the lead.

## Frontend Rules

For lead transfer, use this rule:

```txt
Transfer target = organization user id
```

Do not send:

```txt
team_id
membership_id
team_member_id
```

Send:

```txt
assigned_to = member.user.id
```

## Current Things To Check

1. Single unassign may not work because it sends `undefined` instead of `null`.
2. `types/lead/lead.schema.ts` update payload currently has `assigned_to: z.string().optional()`. If unassign is required, change it to nullable optional.
3. `types/lead/lead.payload.ts` should infer from schema, so schema change should flow into hook/service types.
4. `LeadAssignDropdownPresenter` lives inside leads, but deals/reminders also use assignment UI. Later it can move to `components/shared/assign-dropdown.tsx`.
5. Bulk assign dialog shows `Assigning...` text but no spinner yet. If you want same submit spinner behavior, add `Loader2` there too.

## Postman Examples

Single assign:

```txt
PATCH {{baseURL}}/api/v1/organizations/:orgId/leads/:id
```

```json
{
  "assigned_to": "54071881-58e2-11f1-9e44-fa10c342f648"
}
```

Single unassign:

```json
{
  "assigned_to": null
}
```

Bulk assign:

```txt
POST {{baseURL}}/api/v1/organizations/:orgId/leads/bulk
```

```json
{
  "lead_ids": [
    "LEAD_ID_1",
    "LEAD_ID_2"
  ],
  "action": "assign",
  "assigned_to": "54071881-58e2-11f1-9e44-fa10c342f648"
}
```

Bulk unassign:

```json
{
  "lead_ids": [
    "LEAD_ID_1",
    "LEAD_ID_2"
  ],
  "action": "assign",
  "assigned_to": null
}
```

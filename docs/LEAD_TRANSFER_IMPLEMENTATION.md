# Lead Transfer Implementation Plan

This document defines how to implement lead transfer while respecting the real organization/team hierarchy.

The team structure can be simple or deeply nested:

```txt
Organization
  Operations Department
    North Operations
      North Onboarding
  Sales Department
    Gujarat Region
      Surat Branch
        Surat Sales Team
  Support Department
    Technical Support
```

Because the real-world structure can become complex, the transfer UI should not be a flat member list only. It should help users find colleagues through the team tree.

## Goal

Allow a user to transfer one or many leads to a colleague when they are overloaded, unavailable, on leave, or when another colleague should handle the lead.

Example:

```txt
Amit has many missed follow-up leads.
Amit is on leave today.
Amit or his manager transfers those leads to Priya.
Priya becomes the assigned owner.
```

## V1 Decision

V1 transfer assigns leads to a user, not to a team.

The backend value remains:

```txt
assigned_to = user_id
```

The team tree is used only to help select the right user.

Do not send these as the transfer target in V1:

```txt
team_id
membership_id
team_member_id
```

Send:

```txt
assigned_to = selected member.user.id
```

## Existing Frontend Support

The current lead assignment model already supports the core transfer action.

Single update:

```txt
PATCH /api/v1/organizations/:orgId/leads/:leadId
```

Payload:

```json
{
  "assigned_to": "USER_ID"
}
```

Unassign:

```json
{
  "assigned_to": null
}
```

Bulk transfer:

```txt
POST /api/v1/organizations/:orgId/leads/bulk
```

Payload:

```json
{
  "lead_ids": ["LEAD_ID_1", "LEAD_ID_2"],
  "action": "assign",
  "assigned_to": "USER_ID"
}
```

Bulk unassign:

```json
{
  "lead_ids": ["LEAD_ID_1", "LEAD_ID_2"],
  "action": "assign",
  "assigned_to": null
}
```

Relevant frontend files:

```txt
services/lead-service.ts
hooks/use-lead.ts
components/leads/containers/use-lead-row-actions.ts
components/leads/containers/use-lead-bulk-actions.ts
components/leads/presenters/lead-assign-dropdown.presenter.tsx
components/leads/presenters/bulk-assign-dialog.presenter.tsx
```

## Transfer Types

### Single Lead Transfer

User flow:

```txt
Lead row or profile
Click Transfer
Choose colleague from team-aware selector
Optionally enter reason
Confirm
```

Result:

```txt
lead.assigned_to changes to selected user id
```

### Bulk Lead Transfer

User flow:

```txt
Select multiple leads
Click Transfer
Choose colleague from team-aware selector
Optionally enter reason
Confirm
```

This is important for missed/due leads, because a user may need to hand off many leads at once.

## Team-Aware Member Selection

### Why Needed

A flat member dropdown does not scale when the organization has departments, regions, branches, and nested teams.

Instead of showing only:

```txt
Priya
Rahul
Amit
Sneha
```

The UI should support:

```txt
Sales Department
  Gujarat Region
    Surat Branch
      Surat Sales Team
        Priya
        Rahul
```

### Recommended Selector Behavior

The transfer selector should include:

```txt
Search by member name/email
Filter or browse by team tree
Show member role
Show current team path
Show inactive/unavailable state if available
```

Example display:

```txt
Priya Shah
Sales Executive
Sales Department / Gujarat Region / Surat Branch / Surat Sales Team
```

### Team Source

Use the team tree API for hierarchy:

```txt
GET /api/v1/organizations/:orgId/teams/tree
```

Frontend service/hook:

```txt
services/team-service.ts -> teamService.tree(orgId)
hooks/use-team.ts -> useTeamsTree(orgId)
```

The tree contains teams and members:

```ts
interface UITeamUnitTree {
  id: string;
  name: string;
  children: UITeamUnitTree[];
  members: UITeamTreeMember[];
}
```

Each member has:

```ts
member.user.id
member.user.name
member.user.email
member.role.name
member.membership_id
```

For transfer, use:

```txt
member.user.id
```

Do not use:

```txt
member.membership_id
team.id
```

## Building A Transfer Member List

The frontend can flatten the team tree into selectable users while preserving team path.

Suggested UI shape:

```ts
interface TransferTargetMember {
  user_id: string;
  name: string;
  email: string;
  role_name: string;
  team_id: string;
  team_name: string;
  team_path: string;
  membership_id: string;
  is_active: boolean;
}
```

Example:

```json
{
  "user_id": "USER_ID",
  "name": "Priya Shah",
  "email": "priya@example.com",
  "role_name": "sales",
  "team_id": "SURAT_SALES_TEAM_ID",
  "team_name": "Surat Sales Team",
  "team_path": "Sales Department / Gujarat Region / Surat Branch / Surat Sales Team",
  "membership_id": "MEMBERSHIP_ID",
  "is_active": true
}
```

Only `user_id` is sent to the lead API.

## Suggested Helper

Create a helper near lead/team container logic, or a shared utility if reused elsewhere.

```ts
function flattenTransferMembers(
  teams: UITeamUnitTree[],
  parentPath: string[] = []
): TransferTargetMember[] {
  return teams.flatMap((team) => {
    const path = [...parentPath, team.name];

    const members = team.members.map((member) => ({
      user_id: member.user.id,
      name: member.user.name,
      email: member.user.email,
      role_name: member.role.name,
      team_id: team.id,
      team_name: team.name,
      team_path: path.join(" / "),
      membership_id: member.membership_id,
      is_active: member.is_active,
    }));

    return [
      ...members,
      ...flattenTransferMembers(team.children, path),
    ];
  });
}
```

If one user can belong to multiple teams, decide whether to show them once per team path or deduplicate by `user_id`.

Recommended V1:

```txt
Show once per team path if backend allows multiple memberships.
Still send only user_id.
```

## Permission Rules

Backend must enforce transfer permissions. Frontend can hide invalid options for usability.

Suggested rules:

| Role | Transfer allowed |
| --- | --- |
| Sales person | Own leads to same-team colleagues. |
| Manager | Leads in own team and child teams to members in own team and child teams. |
| Admin / Owner | Any lead to any active organization member. |

If your business wants open transfer, sales users can transfer own leads to any active colleague. But same-team transfer is safer for V1.

## Team Scope Rules

When applying team scope, include child teams.

Example:

```txt
Sales Department manager
```

Can transfer leads involving users inside:

```txt
Sales Department
Gujarat Region
Surat Branch
Surat Sales Team
```

Example:

```txt
Surat Branch manager
```

Can transfer leads involving users inside:

```txt
Surat Branch
Surat Sales Team
```

This requires backend to understand the team tree and descendant relationships.

## Transfer Type Classification

The same transfer UI should cover all practical transfer types:

```txt
Same team
Same department, different team/branch
Different department
Manager/admin recovery transfer
```

V1 should not create separate backend actions for each type. Every transfer still updates:

```txt
assigned_to = selected user id
```

The business meaning is derived from the selected users' team paths.

### Required Context

For every transfer, capture or display:

```txt
From user
From team path
To user
To team path
Transfer type
Reason
Note optional
```

### Same Team Transfer

Definition:

```txt
from_team_id === to_team_id
```

Use cases:

```txt
User is busy
User is on leave
Workload balancing
Missed follow-up recovery
```

UX rule:

```txt
Reason optional or recommended
No warning needed
```

### Same Department, Different Team Or Branch

Definition:

```txt
Top-level department is same
Specific team/branch is different
```

Example:

```txt
From: Sales Department / Gujarat Region / Surat Branch
To:   Sales Department / Gujarat Region / Ahmedabad Branch
```

Use cases:

```txt
Wrong branch
Wrong region
Customer belongs to another territory
Manager reassignment
```

UX rule:

```txt
Reason recommended
Show transfer type clearly
```

Suggested UI text:

```txt
This transfer moves leads within Sales Department, from Surat Branch to Ahmedabad Branch.
```

### Different Department Transfer

Definition:

```txt
Top-level department is different
```

Example:

```txt
From: Sales Department / Gujarat Region / Surat Branch
To:   Support Department / Technical Support
```

Use cases:

```txt
Wrong department
Customer needs support/onboarding
Lead is not sales-owned anymore
Manager reassignment
```

UX rule:

```txt
Reason required
Show warning before confirm
```

Suggested UI warning:

```txt
This transfer moves leads from Sales Department to Support Department.
Reason is required for cross-department transfer.
```

### Manager/Admin Recovery Transfer

Definition:

```txt
Manager or admin transfers leads because the current owner cannot act.
```

Common entry point:

```txt
Needs Attention -> Missed / Due Today / Unassigned -> Bulk Transfer
```

Use cases:

```txt
User is on leave
User has too many overdue leads
Manager is redistributing workload
Admin is cleaning up stuck leads
```

UX rule:

```txt
Reason recommended for same-team recovery
Reason required if cross-department
```

## Deriving Transfer Type

Use the team path produced by the team-aware selector.

Suggested transfer target shape:

```ts
interface TransferTargetMember {
  user_id: string;
  name: string;
  email: string;
  role_name: string;
  team_id: string;
  team_name: string;
  team_path: string;
  team_path_ids?: string[];
  membership_id: string;
  is_active: boolean;
}
```

Prefer `team_path_ids` if available because names can change.

Classification helper:

```ts
type TransferType = "same_team" | "same_department" | "cross_department";

function getTransferType(
  from: TransferTargetMember,
  to: TransferTargetMember
): TransferType {
  if (from.team_id === to.team_id) {
    return "same_team";
  }

  const fromRoot = from.team_path_ids?.[0] ?? from.team_path.split(" / ")[0];
  const toRoot = to.team_path_ids?.[0] ?? to.team_path.split(" / ")[0];

  if (fromRoot === toRoot) {
    return "same_department";
  }

  return "cross_department";
}
```

## Reason Requirement Rules

Suggested V1 rule:

| Transfer type | Reason rule |
| --- | --- |
| Same team | Optional |
| Same department, different team/branch | Recommended |
| Different department | Required |
| Bulk transfer of missed leads | Recommended |
| Cross-department bulk transfer | Required |

Frontend can enforce reason requirements for UX, but backend should also validate if cross-department reason is mandatory.

## Transfer Confirmation Summary

Before the final action, show a clear confirmation summary.

Same team:

```txt
Transfer 8 leads from Amit Shah to Priya Mehta.
Transfer type: Same team
Team: Sales Department / Gujarat Region / Surat Branch / Surat Sales Team
```

Same department:

```txt
Transfer 5 leads from Amit Shah to Rahul Patel.
Transfer type: Same department, different branch
From: Sales Department / Gujarat Region / Surat Branch
To: Sales Department / Gujarat Region / Ahmedabad Branch
Reason: Wrong region / branch
```

Different department:

```txt
Transfer 3 leads from Amit Shah to Sneha Joshi.
Transfer type: Cross-department transfer
From: Sales Department / Gujarat Region / Surat Branch
To: Support Department / Technical Support
Reason: Customer needs support
```

## Activity Text By Transfer Type

Same team:

```txt
Lead transferred from Amit Shah to Priya Mehta in Surat Sales Team.
Reason: Workload balancing.
```

Same department:

```txt
Lead transferred from Amit Shah to Rahul Patel within Sales Department.
From: Surat Branch
To: Ahmedabad Branch
Reason: Wrong region / branch.
```

Different department:

```txt
Lead transferred from Amit Shah to Sneha Joshi across departments.
From: Sales Department / Surat Branch
To: Support Department / Technical Support
Reason: Customer needs support.
```
## Transfer Reason

Add optional reason to the transfer flow.

Reasons help managers understand why ownership changed.

Examples:

```txt
User is on leave
Workload balancing
Follow-up missed
Customer belongs to another region
Manager reassigned
```

Suggested frontend field:

```txt
Reason optional
```

Suggested payload extension if backend supports it:

Single transfer:

```json
{
  "assigned_to": "USER_ID",
  "transfer_reason": "Amit is on leave today"
}
```

Bulk transfer:

```json
{
  "lead_ids": ["LEAD_ID_1", "LEAD_ID_2"],
  "action": "assign",
  "assigned_to": "USER_ID",
  "transfer_reason": "Workload balancing"
}
```

If backend does not support `transfer_reason` yet, implement transfer first and add reason later.

## Transfer Activity

Every assignment change should create a lead activity entry.

Suggested activity:

```txt
Lead transferred from Amit to Priya.
Reason: Amit is on leave today.
```

Suggested metadata:

```json
{
  "from_user_id": "OLD_USER_ID",
  "from_user_name": "Amit",
  "to_user_id": "NEW_USER_ID",
  "to_user_name": "Priya",
  "transferred_by": "CURRENT_USER_ID",
  "transfer_reason": "Amit is on leave today"
}
```

Bulk transfer should create an activity on each affected lead.

## UI Changes

### Rename Assignment Language

Current UI may say:

```txt
Assign Member
Bulk Assign
```

For this feature, use transfer language where ownership is changing:

```txt
Transfer Lead
Bulk Transfer
Transfer To
```

If the lead is unassigned, `Assign` is still acceptable.

Recommended wording:

```txt
Assigned To
Transfer
Unassign
```

### Single Row Action

Current row assignment dropdown can evolve into a transfer dropdown/modal.

For simple quick changes:

```txt
Assigned To dropdown -> select colleague -> transfer immediately
```

For reason/history:

```txt
Transfer action -> modal -> select colleague + reason -> confirm
```

Recommended V1 UX:

```txt
Use modal for bulk transfer.
Use dropdown or modal for single transfer depending on whether reason is required.
```

### Bulk Transfer Modal

Fields:

```txt
Selected lead count
Team/member selector
Reason optional
Confirm transfer
```

Example:

```txt
Transfer 12 leads to Priya Shah
Reason: Amit is on leave today
```

### Needs Attention Integration

Lead transfer should work naturally from the `Needs Attention` tab.

Expected manager/admin workflow:

```txt
Open Needs Attention
Filter to Missed or Unassigned
Select leads
Bulk Transfer to colleague
Confirm
```

This solves the real operational problem: due/missed leads should not get stuck with an unavailable user.

## Backend Requirements

### Required For V1

Backend should already support:

```txt
PATCH lead assigned_to
POST leads/bulk action=assign
```

Backend must validate:

```txt
Target user is active organization member
Current user can transfer this lead
Current user can transfer to target user
```

### Recommended For V1

Add optional:

```txt
transfer_reason
```

Create activity when `assigned_to` changes.

Return updated lead with:

```txt
assigned_to
assigned_to_name
updated_at
```

### Future Backend Support

Later, if you want team queues, add a separate field such as:

```txt
assigned_team_id
```

That is not part of V1.

## Frontend Implementation Steps

1. Load team tree in lead list/profile transfer flows.
2. Flatten tree into transfer target members with team path.
3. Replace flat member selector with team-aware member selector.
4. Keep API payload as `assigned_to: user_id`.
5. Add bulk transfer modal support for selected leads.
6. Add optional reason field if backend supports it.
7. Invalidate lead list/detail queries after transfer.
8. Show success/error toast.
9. Ensure `Needs Attention` workflows can bulk transfer missed/unassigned leads.

## Files Likely To Change

Lead list transfer:

```txt
components/leads/containers/lead-list.container.tsx
components/leads/containers/use-lead-list-display-data.ts
components/leads/containers/use-lead-row-actions.ts
components/leads/containers/use-lead-bulk-actions.ts
components/leads/containers/use-lead-bulk-dialog-props.ts
components/leads/presenters/lead-assign-dropdown.presenter.tsx
components/leads/presenters/bulk-assign-dialog.presenter.tsx
```

Team data:

```txt
hooks/use-team.ts
services/team-service.ts
types/team/*
```

Lead types/services if reason is added:

```txt
types/lead/lead.schema.ts
types/lead/lead.payload.ts
services/lead-service.ts
hooks/use-lead.ts
```

Lead profile transfer, if added there:

```txt
app/(dashboard)/leads/[id]/page.tsx
components/leads/profile/*
```

## V1 Acceptance Criteria

Single transfer:

```txt
User can transfer one lead to another active colleague.
Lead assigned_to changes to selected user id.
Lead list updates after transfer.
```

Bulk transfer:

```txt
User can select multiple leads and transfer them to one colleague.
All selected leads update.
Selection clears after success.
```

Team-aware selector:

```txt
Selector shows member name, role, and team path.
User can search by name/email.
User can browse or filter by team tree.
```

Permissions:

```txt
Sales cannot transfer leads they are not allowed to transfer.
Manager can transfer team/child-team leads according to backend scope.
Admin/Owner can transfer across organization.
```

Activity:

```txt
Transfer creates activity/history entry when backend supports it.
```

Needs Attention workflow:

```txt
Manager can filter Needs Attention to Missed/Unassigned and bulk transfer those leads.
```

## Open Questions

1. Can sales users transfer only to same-team colleagues, or to any organization member?
2. Is transfer reason optional or required for bulk transfer?
3. Does backend currently create activity when `assigned_to` changes?
4. Can one user belong to multiple teams?
5. Should inactive members be hidden or shown disabled?
6. Should managers transfer only child-team leads, or all leads they can see?
7. Should unassigned leads be assignable by managers only, or also sales users?
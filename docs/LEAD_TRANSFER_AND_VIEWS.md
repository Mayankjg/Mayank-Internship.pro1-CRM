# Lead Transfer And Lead Views

This document captures the planned discussion for two lead features:

1. Lead transfer between colleagues.
2. A simplified lead tab/view structure, including `My Leads` and a combined attention view.

The goal is to separate access control from daily working views.

## Current Behavior

The current lead list behaves mostly by role scope:

| Role | Current lead visibility |
| --- | --- |
| Sales person | Sees leads assigned to self. |
| Manager | Sees assigned and unassigned leads in allowed scope. |
| Admin / Owner | Sees assigned and unassigned leads across the organization. |

This is correct as a base permission model.

However, manager and admin users still need working views like `My Leads`, because they may personally own a small set of leads while also being allowed to see many more leads.

## Important Distinction

Permission scope and lead views are different.

```txt
Permission scope = what the user is allowed to see.
Lead view/tab     = what the user wants to work on right now.
```

Example:

```txt
Admin can see all organization leads.
Admin's My Leads should show only leads assigned to that admin user.
```

## Feature 1: Lead Transfer

### Problem

A user may have many leads due for follow-up. If the user is overloaded, absent, or unable to handle those leads, they should be able to transfer them to a colleague.

Example:

```txt
Amit has many due leads.
Amit is on leave.
Amit transfers selected leads to Priya.
Priya becomes responsible for those leads.
```

### Recommended V1

Lead transfer V1 should be direct colleague transfer.

```txt
Lead assigned_to changes from one user id to another user id.
```

The current frontend and API shape already support this basic model through:

```ts
assigned_to: string | null
```

### Transfer Flows

Single lead transfer:

```txt
Lead row / lead profile -> Transfer -> choose colleague -> confirm
```

Bulk lead transfer:

```txt
Select leads -> Transfer -> choose colleague -> optional reason -> confirm
```

Bulk transfer is important because the real use case often involves many due or missed leads.

### Transfer Payload

Current assign/update shape:

```json
{
  "assigned_to": "USER_ID"
}
```

Unassign shape:

```json
{
  "assigned_to": null
}
```

Bulk transfer shape:

```json
{
  "lead_ids": ["LEAD_ID_1", "LEAD_ID_2"],
  "action": "assign",
  "assigned_to": "USER_ID"
}
```

### Transfer Reason

For a better audit trail, transfer should optionally include a reason.

Example reasons:

```txt
On leave
Workload balancing
Customer belongs to another region
Follow-up ownership changed
```

Possible payload extension:

```json
{
  "assigned_to": "USER_ID",
  "transfer_reason": "Amit is on leave today"
}
```

For bulk:

```json
{
  "lead_ids": ["LEAD_ID_1", "LEAD_ID_2"],
  "action": "assign",
  "assigned_to": "USER_ID",
  "transfer_reason": "Workload balancing"
}
```

### Transfer Activity

Every transfer should create an activity/history entry.

Suggested activity text:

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
  "reason": "Amit is on leave today"
}
```

### Team Hierarchy In Transfer UI

The organization can have a complex tree:

```txt
Organization
  Sales Department
    Gujarat Region
      Surat Branch
        Surat Sales Team
```

For V1, lead transfer should still assign to a user, not a team.

The team tree can be used as a selection helper:

```txt
Choose team -> choose member -> transfer to member
```

Final API value remains:

```txt
assigned_to = selected user id
```

### Permissions For Transfer

Suggested rules:

| Role | Transfer permission |
| --- | --- |
| Sales person | Can transfer own leads to colleagues in same team, if allowed. |
| Manager | Can transfer leads in own team / child teams. |
| Admin / Owner | Can transfer any lead to any active organization member. |

These rules should be enforced by backend. Frontend can hide or disable invalid actions for better UX.

### Not In V1

These are useful later but should not block V1:

```txt
Manager approval before transfer
Transfer to team queue
Auto redistribution of overdue leads
Transfer requests
```

## Feature 2: My Leads And Combined Attention View

### Why My Leads Is Still Needed

`My Leads` should not replace current permission rules.

It is a productivity view:

```txt
My Leads = leads assigned to the current logged-in user.
```

For sales users, `All` and `My Leads` may be the same because they only see their own leads.

For manager/admin users, `My Leads` is useful because they may see many leads but personally own only a few.

Example:

```txt
Manager can see 500 team leads.
Manager has 12 leads assigned to self.
My Leads shows only those 12.
```

### Reducing Lead Tabs

The current tab row mixes different concepts:

```txt
All | New | Unassigned | Today | Missed | Hot | Won | Lost | Void
```

These are mixed categories:

| Type | Examples |
| --- | --- |
| Ownership | All, Unassigned |
| Status | New, Won, Lost, Void |
| Follow-up timing | Today, Missed |
| Priority | Hot |

When `My Leads` is added, the row can become crowded.

### Recommended Manager/Admin Tabs

Use fewer tabs:

```txt
All | My Leads | Needs Attention
```

Meaning:

| Tab | Meaning |
| --- | --- |
| All | All leads the user is allowed to see. |
| My Leads | Leads assigned to the current user. |
| Needs Attention | Combined queue of leads that need action. |

### Needs Attention Definition

`Needs Attention` combines these four current queues:

```txt
New
Unassigned
Today
Missed
```

A lead should appear in `Needs Attention` if it matches any of these:

```txt
status = new
OR assigned_to = null
OR follow-up is due today
OR follow-up is overdue / missed
```

These checks should be evaluated independently, not as an `if/else` chain. A lead can match more than one reason at the same time.

Example:

```txt
status = new
assigned_to = null
follow_up_date = null

Matches:
New + Unassigned
```

Suggested logic:

```ts
const attentionReasons = [];

if (lead.status === "new") {
  attentionReasons.push("new");
}

if (lead.assigned_to === null) {
  attentionReasons.push("unassigned");
}

if (lead.follow_up_date === today && !["won", "lost", "void"].includes(lead.status)) {
  attentionReasons.push("due_today");
}

if (lead.follow_up_date < today && !["won", "lost", "void"].includes(lead.status)) {
  attentionReasons.push("missed");
}
```

A lead qualifies for `Needs Attention` when:

```txt
attentionReasons.length > 0
```

Closed leads should not keep appearing as due or missed only because they have an old follow-up date. Guard follow-up based attention with:

```txt
status NOT IN won, lost, void
```

Each row can show badges explaining why it appears there:

```txt
New
Unassigned
Due Today
Missed
```

This is better than four separate tabs because managers usually want one operational queue:

```txt
Show me the leads that need action.
```

### Optional Filters Inside Needs Attention

The combined tab can still allow filtering by attention type:

```txt
All Attention
New
Unassigned
Due Today
Missed
```

This can be a dropdown/filter instead of separate main tabs.

This filter is important at scale. Admins and managers should not scan hundreds of rows looking for small badges.

Expected workflow:

```txt
Open Needs Attention
Choose sub-filter: Missed / Unassigned / New / Due Today
Bulk select leads
Transfer or update them
```

The `Needs Attention` tab should already be filtered to only actionable leads. Badges are a secondary confirmation, not the primary discovery method.

### Attention Counts

The attention sub-filter should show counts:

```txt
All Attention (13)
New (2)
Unassigned (10)
Due Today (0)
Missed (3)
```

This helps a manager/admin know where the real workload is before opening each subset.

### Attention Sorting And Grouping

For large lists, the UI should support:

```txt
Sort by urgency
Sort missed by days overdue
Group by attention reason
```

Suggested urgency order:

```txt
Missed
Due Today
Unassigned
New
```

If grouping is enabled, the list can display sections:

```txt
Missed
  Lead 1
  Lead 2

Unassigned
  Lead 3
  Lead 4

New
  Lead 5
```

Grouping is optional for V1, but filtering and counts should be treated as core behavior.

### Role-Based Tab Suggestions

Sales person:

```txt
My Leads | Needs Attention
```

Manager:

```txt
All | My Leads | Needs Attention
```

Admin / Owner:

```txt
All | My Leads | Needs Attention
```

If needed, `Unassigned` can remain visible as a separate tab for admin/manager, but the cleaner first option is to keep it inside `Needs Attention`.

## Backend Requirements

### For My Leads

Backend should support a tab/scope:

```txt
tab=my
```

Meaning:

```txt
assigned_to = current logged-in user id
```

Backend should return a count:

```json
{
  "tab_counts": {
    "all": 26,
    "my": 4,
    "attention": 13
  }
}
```

### For Needs Attention

Backend should support:

```txt
tab=attention
```

The backend should calculate this server-side because local frontend merging can miss records from other pages.

Suggested attention condition:

```txt
status = new
OR assigned_to IS NULL
OR follow_up_date = today AND status NOT IN (won, lost, void)
OR follow_up_date < today AND status NOT IN (won, lost, void)
```

Exact follow-up logic should match the backend's reminder/follow-up data model.

If follow-up is stored in reminders/tasks instead of directly on the lead record, backend should compute `due_today` and `missed` from the active pending reminder/task associated with the lead.

Backend should also return the reason(s), not only whether the lead is in the attention tab.

Suggested shape:

```ts
interface LeadAttentionInfo {
  is_new: boolean;
  is_unassigned: boolean;
  is_due_today: boolean;
  is_missed: boolean;
  days_overdue?: number;
  due_date?: string;
}
```

On each lead:

```ts
interface Lead {
  attention?: LeadAttentionInfo;
}
```

This prevents frontend and backend logic from drifting apart.

Backend should also return attention counts:

```ts
interface AttentionCounts {
  all: number;
  new: number;
  unassigned: number;
  due_today: number;
  missed: number;
}
```

### For Transfer Reason And History

Backend should optionally accept:

```txt
transfer_reason
```

and create lead activity entries when `assigned_to` changes.

## Frontend Requirements

### Lead Tab Count Types

Add new tab counts:

```ts
my: number;
attention: number;
```

### Tab Mapping

Map UI tab names to backend tab values:

```ts
All: "all",
My Leads: "my",
Needs Attention: "attention",
```

### UI Changes

Replace crowded tab row with:

```txt
All | My Leads | Needs Attention
```

Inside `Needs Attention`, show reason badges on rows:

```txt
New
Unassigned
Due Today
Missed
```

Add a sub-filter inside `Needs Attention`:

```txt
All Attention | New | Unassigned | Due Today | Missed
```

Each option should show a count if backend provides it.

### Transfer UI Changes

Add or rename assign action to transfer where appropriate:

```txt
Assign Member -> Transfer
Bulk Assign -> Bulk Transfer
```

Recommended transfer modal fields:

```txt
Target colleague
Reason optional
Confirm
```

Team tree can be used to group/select members, but V1 should still send a user id.

## Recommended Build Order

1. Add backend support for `tab=my` and `tab=attention`.
2. Add counts for `my` and `attention`.
3. Update frontend tabs to `All | My Leads | Needs Attention`.
4. Add row badges showing why a lead is in `Needs Attention`.
5. Improve single and bulk transfer UI wording.
6. Add optional transfer reason if backend supports it.
7. Ensure lead activity records assignment changes.

## Open Questions

1. Should sales users see `All`, or should their first tab simply be `My Leads`?
2. Should `Unassigned` remain a separate manager/admin tab, or live only inside `Needs Attention`?
3. Can sales users transfer leads directly to colleagues, or only to same-team colleagues?
4. Should transfer reason be required for bulk transfer?
5. Should transfer to team queue be a future feature?

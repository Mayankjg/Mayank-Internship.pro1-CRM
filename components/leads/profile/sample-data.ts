import type { NoteItem, ReminderItem } from "./types";

export const SAMPLE_NOTES: NoteItem[] = [
  {
    id: 1,
    author: "Rahul Arya",
    authorInitials: "RA",
    content:
      "Interested in annual pricing. Meeting scheduled for Friday at 11 AM. Client seems very engaged and wants to explore enterprise features.",
    timestamp: "Today, 10:30 AM",
  },
  {
    id: 2,
    author: "Priya Shah",
    authorInitials: "PS",
    content:
      "Sent intro email with product brochure. Client responded positively and wants a demo.",
    timestamp: "Yesterday, 4:15 PM",
  },
];

export const SAMPLE_REMINDERS: ReminderItem[] = [
  {
    id: 1,
    title: "Follow-up Call",
    description: "Call to discuss the proposal and pricing details.",
    dueDate: "03 Jun 2026",
    dueTime: "11:00 AM",
    status: "pending",
  },
  {
    id: 2,
    title: "Send Demo Recording",
    description: "Share the recorded demo link over email.",
    dueDate: "05 Jun 2026",
    dueTime: "3:00 PM",
    status: "pending",
  },
  {
    id: 3,
    title: "Initial Contact",
    description: "First call to introduce the product.",
    dueDate: "30 May 2026",
    dueTime: "10:00 AM",
    status: "done",
  },
];

"use client";

import { useState } from "react";
import { ProfileHero } from "@/components/leads/profile/profile-hero";
import { ProfileLeftColumn } from "@/components/leads/profile/profile-left-column";
import { ProfileKpiBar, ProfileTabsPanel } from "@/components/leads/profile/profile-middle-column";
import { ProfileRightColumn } from "@/components/leads/profile/profile-right-column";
import {
  EditContactDialog,
  AddProductDialog,
  AddTaskDialog,
  AddTagDialog,
  ChangePipelineDialog,
  EditReminderDialog,
} from "@/components/leads/profile/dialogs";
import { SAMPLE_NOTES } from "@/components/leads/profile/sample-data";
import type {
  ProfileSectionPresenterProps,
  NoteItem,
  ReminderItem,
  ContactFormData,
} from "@/components/leads/profile/types";

export type {
  TaskFormData,
  PipelineFormData,
  ReminderFormData,
  ContactFormData,
  ProductFormData,
} from "@/components/leads/profile/types";

export function ProfileSectionPresenter({
  lead,
  tabs,
  activeTab,
  priority,
  tasks,
  timeline,
  reminders: initialReminders,
  teamMembers = [],
  onTabChange,
  onPriorityChange,
  onToggleTask,
  onContactSave,
  onProductAdd,
  onAddTag,
  onAddTask,
  onChangePipeline,
  onQuickAction,
  onEditReminder,
}: ProfileSectionPresenterProps) {
  // ─── Dialog open state ────────────────────────────────────────────────────
  const [editContactOpen, setEditContactOpen] = useState(false);
  const [addProductOpen, setAddProductOpen] = useState(false);
  const [addTagOpen, setAddTagOpen] = useState(false);
  const [addTaskOpen, setAddTaskOpen] = useState(false);
  const [changePipelineOpen, setChangePipelineOpen] = useState(false);
  const [editReminderOpen, setEditReminderOpen] = useState(false);

  // ─── Local state ──────────────────────────────────────────────────────────
  const [notes, setNotes] = useState<NoteItem[]>(SAMPLE_NOTES);
  const [newNote, setNewNote] = useState("");
  const [reminders, setReminders] = useState<ReminderItem[]>(initialReminders);
  const [localTasks, setLocalTasks] = useState(tasks);

  // ─── Handlers ─────────────────────────────────────────────────────────────
  function handleAddNote() {
    if (!newNote.trim()) return;
    setNotes((prev) => [{ id: Date.now(), author: "You", authorInitials: "YO", content: newNote.trim(), timestamp: "Just now" }, ...prev]);
    setNewNote("");
  }

  function handleToggleReminder(id: number) {
    setReminders((prev) => prev.map((r) => r.id === id ? { ...r, status: r.status === "done" ? "pending" : "done" } : r));
  }

  function handleToggleLocalTask(index: number) {
    setLocalTasks((prev) => prev.map((t, i) => i === index ? { ...t, done: !t.done } : t));
    onToggleTask(index);
  }

  function handleAddLocalTask(data: { name: string; due: string }) {
    setLocalTasks((prev) => [...prev, { name: data.name, due: data.due || "TBD", done: false }]);
    onAddTask?.(data);
  }

  const contactInitial: ContactFormData = {
    email: lead.email === "N/A" ? "" : lead.email,
    phone: lead.phone === "N/A" ? "" : lead.phone,
    company: lead.company === "N/A" ? "" : lead.company,
    website: lead.website === "N/A" ? "" : lead.website,
    source: lead.source === "Unknown" ? "" : lead.source,
  };

  return (
    <>
      {/* ─── Dialogs ──────────────────────────────────────────────────────── */}
      <EditContactDialog open={editContactOpen} onOpenChange={setEditContactOpen} initial={contactInitial} onSave={(d) => onContactSave?.(d)} />
      <AddProductDialog open={addProductOpen} onOpenChange={setAddProductOpen} onAdd={(d) => onProductAdd?.(d)} />
      <AddTagDialog open={addTagOpen} onOpenChange={setAddTagOpen} onAdd={(t) => onAddTag?.(t)} />
      <AddTaskDialog open={addTaskOpen} onOpenChange={setAddTaskOpen} onAdd={handleAddLocalTask} teamMembers={teamMembers} />
      <ChangePipelineDialog open={changePipelineOpen} onOpenChange={setChangePipelineOpen} initial={{ pipeline: lead.pipeline, stage: lead.stage }} onSave={(d) => onChangePipeline?.(d)} />
      <EditReminderDialog open={editReminderOpen} onOpenChange={setEditReminderOpen} initial={{ title: lead.reminder.title, date: lead.reminder.date, description: lead.reminder.description }} onSave={(d) => onEditReminder?.(d)} />

      {/* ─── Layout ───────────────────────────────────────────────────────── */}
      <div style={{ transform: "scale(0.95)", transformOrigin: "top left", width: `${(1 / 0.95) * 100}%` }}>
        <div className="flex-1 overflow-auto p-1">
          <ProfileHero lead={lead} />

          <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(220px,0.8fr)_minmax(420px,1.7fr)_minmax(220px,0.8fr)]">
            <ProfileLeftColumn
              lead={lead}
              onEditContact={() => setEditContactOpen(true)}
              onAddProduct={() => setAddProductOpen(true)}
              onChangePipeline={() => setChangePipelineOpen(true)}
              onAddTag={() => setAddTagOpen(true)}
            />

            <div className="flex min-w-0 flex-col gap-3">
              <ProfileKpiBar
                lastContacted={lead.lastContacted}
                nextFollowUp={lead.nextFollowUp}
                engagement={lead.engagement}
                activity={lead.activity}
              />
              <ProfileTabsPanel
                tabs={tabs}
                activeTab={activeTab}
                localTasks={localTasks}
                timeline={timeline}
                notes={notes}
                newNote={newNote}
                reminders={reminders}
                onTabChange={onTabChange}
                onToggleTask={handleToggleLocalTask}
                onAddTask={() => setAddTaskOpen(true)}
                onNewNoteChange={setNewNote}
                onAddNote={handleAddNote}
                onToggleReminder={handleToggleReminder}
                onAddReminder={() => setEditReminderOpen(true)}
              />
            </div>

            <ProfileRightColumn
              lead={lead}
              priority={priority}
              localTasks={localTasks}
              reminders={reminders}
              onPriorityChange={onPriorityChange}
              onToggleTask={handleToggleLocalTask}
              onToggleReminder={handleToggleReminder}
              onAddTask={() => setAddTaskOpen(true)}
              onAddTag={() => setAddTagOpen(true)}
              onAddProduct={() => setAddProductOpen(true)}
              onAddReminder={() => setEditReminderOpen(true)}
              onChangePipeline={() => setChangePipelineOpen(true)}
              onQuickAction={onQuickAction}
            />
          </div>
        </div>
      </div>
    </>
  );
}
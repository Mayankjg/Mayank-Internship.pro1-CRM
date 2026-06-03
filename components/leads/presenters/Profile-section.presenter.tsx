"use client";

import { useState, useEffect } from "react";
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
  notes: initialNotes,
  teamMembers = [],
  onTabChange,
  onPriorityChange,
  onToggleTask,
  onAddNote,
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
  const [isAddingReminder, setIsAddingReminder] = useState(false); // Track if adding vs editing

  // ─── Local state ──────────────────────────────────────────────────────────
  const [notes, setNotes] = useState<NoteItem[]>(initialNotes);
  const [newNote, setNewNote] = useState("");
  const [reminders, setReminders] = useState<ReminderItem[]>(initialReminders);
  const [localTasks, setLocalTasks] = useState(tasks);

  // Sync notes when prop changes (e.g., after API creates a new note)
  useEffect(() => {
    setNotes(initialNotes);
  }, [initialNotes]);

  // Sync reminders when prop changes (e.g., after API creates a new reminder)
  useEffect(() => {
    setReminders(initialReminders);
  }, [initialReminders]);

  // Sync tasks when prop changes (e.g., after API creates a new task)
  useEffect(() => {
    setLocalTasks(tasks);
  }, [tasks]);

  // ─── Handlers ─────────────────────────────────────────────────────────────
  function handleAddNote() {
    if (!newNote.trim()) return;
    onAddNote?.(newNote);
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

  // Determine reminder initial data based on add vs edit
  const reminderInitial = isAddingReminder
    ? { title: "", date: "", description: "", assigned_to: "" }
    : { title: lead.reminder.title, date: lead.reminder.date, description: lead.reminder.description, assigned_to: "" };

  const handleOpenAddReminder = () => {
    setIsAddingReminder(true);
    setEditReminderOpen(true);
  };

  const handleOpenEditReminder = () => {
    setIsAddingReminder(false);
    setEditReminderOpen(true);
  };

  return (
    <>
      {/* ─── Dialogs ──────────────────────────────────────────────────────── */}
      <EditContactDialog open={editContactOpen} onOpenChange={setEditContactOpen} initial={contactInitial} onSave={(d) => onContactSave?.(d)} />
      <AddProductDialog open={addProductOpen} onOpenChange={setAddProductOpen} onAdd={(d) => onProductAdd?.(d)} />
      <AddTagDialog open={addTagOpen} onOpenChange={setAddTagOpen} onAdd={(t) => onAddTag?.(t)} />
      <AddTaskDialog open={addTaskOpen} onOpenChange={setAddTaskOpen} onAdd={handleAddLocalTask} teamMembers={teamMembers} />
      <ChangePipelineDialog open={changePipelineOpen} onOpenChange={setChangePipelineOpen} initial={{ pipeline: lead.pipeline, stage: lead.stage }} onSave={(d) => onChangePipeline?.(d)} />
      <EditReminderDialog 
        open={editReminderOpen} 
        onOpenChange={setEditReminderOpen} 
        initial={reminderInitial} 
        onSave={(d) => onEditReminder?.(d)} 
        teamMembers={teamMembers}
        isAdding={isAddingReminder}
      />

      {/* ─── Layout ───────────────────────────────────────────────────────── */}
      <div style={{ transform: "scale(0.95)", transformOrigin: "top left", width: `${(1 / 0.95) * 100}%`, fontWeight: 500 }}>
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
                onAddReminder={handleOpenAddReminder}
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
              onAddReminder={handleOpenAddReminder}
              onChangePipeline={() => setChangePipelineOpen(true)}
              onQuickAction={onQuickAction}
            />
          </div>
        </div>
      </div>
    </>
  );
}
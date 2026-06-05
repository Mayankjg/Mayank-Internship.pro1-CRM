"use client";

import { useState, useEffect } from "react";
import { ProfileHero } from "@/components/leads/profile/profile-hero";
import { ProfileLeftColumn } from "@/components/leads/profile/profile-left-column";
import { ProfileKpiBar, ProfileTabsPanel } from "@/components/leads/profile/profile-middle-column";
import { ProfileRightColumn } from "@/components/leads/profile/profile-right-column";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  EditContactDialog,
  AddProductContent,
  AddTaskDialog,
  AddTagContent,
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
  onToggleReminder,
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
  const [isAddingReminder, setIsAddingReminder] = useState(false);
  const [productFormOpen, setProductFormOpen] = useState(false); // For nested product create form
  const [tagFormOpen, setTagFormOpen] = useState(false); // For nested tag create form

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

  function handleToggleReminder(reminderId: string) {
    // Call the parent handler which will update via API
    onToggleReminder?.(reminderId);
  }

  function handleToggleTask(taskId: string) {
    // Optimistically update UI
    setLocalTasks((prev) => prev.map((t) => t.id === taskId ? { ...t, done: !t.done } : t));
    // Call the parent handler which will update via API
    onToggleTask(taskId);
  }

  function handleAddLocalTask(data: { name: string; due: string }) {
    // Don't update local state optimistically for new tasks
    // Let the API response update via useEffect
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

  // Handlers for Quick Actions (right column) - open centered dialogs directly
  const handleQuickActionAddTag = () => {
    setTagFormOpen(true);
  };

  const handleQuickActionAddProduct = () => {
    setProductFormOpen(true);
  };

  const handleQuickActionAddNote = () => {
    // Switch to Notes tab when "Add Note" is clicked from Quick Actions
    onTabChange('Notes');
  };

  // Handlers for Left Column - open popovers
  const handleLeftColumnAddTag = () => {
    setAddTagOpen(true);
  };

  const handleLeftColumnAddProduct = () => {
    setAddProductOpen(true);
  };

  return (
    <>
      {/* ─── Dialogs ──────────────────────────────────────────────────────── */}
      <EditContactDialog open={editContactOpen} onOpenChange={setEditContactOpen} initial={contactInitial} onSave={(d) => onContactSave?.(d)} />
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
      
      {/* Product and Tag create dialogs - rendered at top level for proper centering */}
      <AddProductContent
        isFormOpen={productFormOpen}
        onFormOpenChange={setProductFormOpen}
        onAdd={(d) => {
          onProductAdd?.(d);
          setAddProductOpen(false);
        }}
        renderFormOnly={true}
      />
      <AddTagContent
        isFormOpen={tagFormOpen}
        onFormOpenChange={setTagFormOpen}
        onAdd={(tagId, tagName) => {
          onAddTag?.(tagId, tagName);
          setAddTagOpen(false);
        }}
        renderFormOnly={true}
      />

      {/* ─── Layout ───────────────────────────────────────────────────────── */}
      <div style={{ transform: "scale(0.95)", transformOrigin: "top left", width: `${(1 / 0.95) * 100}%`, fontWeight: 500 }}>
        <div className="flex-1 overflow-auto p-1">
          <ProfileHero lead={lead} />

          <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(220px,0.8fr)_minmax(420px,1.7fr)_minmax(220px,0.8fr)]">
            <ProfileLeftColumn
              lead={lead}
              onEditContact={() => setEditContactOpen(true)}
              onAddProduct={handleLeftColumnAddProduct}
              onChangePipeline={() => setChangePipelineOpen(true)}
              onAddTag={handleLeftColumnAddTag}
              addProductOpen={addProductOpen}
              setAddProductOpen={setAddProductOpen}
              productFormOpen={productFormOpen}
              setProductFormOpen={setProductFormOpen}
              onProductAdd={(d) => {
                onProductAdd?.(d);
                setAddProductOpen(false);
              }}
              addTagOpen={addTagOpen}
              setAddTagOpen={setAddTagOpen}
              tagFormOpen={tagFormOpen}
              setTagFormOpen={setTagFormOpen}
              onTagAdd={(tagId, tagName) => {
                onAddTag?.(tagId, tagName);
                setAddTagOpen(false);
              }}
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
                onToggleTask={handleToggleTask}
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
              onToggleTask={handleToggleTask}
              onToggleReminder={handleToggleReminder}
              onAddTask={() => setAddTaskOpen(true)}
              onAddTag={handleQuickActionAddTag}
              onAddProduct={handleQuickActionAddProduct}
              onAddNote={handleQuickActionAddNote}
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
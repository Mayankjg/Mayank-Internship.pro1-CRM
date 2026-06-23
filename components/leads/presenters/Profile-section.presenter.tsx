"use client";

import { useState } from "react";
import { ProfileHero } from "@/components/leads/profile/profile-hero";
import { ProfileLeftColumn } from "@/components/leads/profile/profile-left-column";
import { ProfileKpiBar, ProfileTabsPanel } from "@/components/leads/profile/profile-middle-column";
import { ProfileRightColumn } from "@/components/leads/profile/profile-right-column";
import {
  EditContactDialog,
  AddProductContent,
  AddTaskDialog,
  AddTagContent,
  EditReminderDialog,
} from "@/components/leads/profile/dialogs";
import type {
  ProfileSectionPresenterProps,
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
  reminders,
  notes,
  teamMembers = [],
  onTabChange,
  onPriorityChange,
  onStageChange,
  onSourceChange,
  onAssigneeChange,
  onToggleTask,
  onToggleReminder,
  onAddNote,
  onContactSave,
  onProductAdd,
  onAddTag,
  onRemoveTag,
  onRemoveProduct,
  onAddTask,
  onChangePipeline,
  onQuickAction,
  onEditReminder,
  onBack,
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
  const [newNote, setNewNote] = useState("");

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
    onToggleTask?.(taskId);
  }

  function handleAddLocalTask(data: { name: string; due: string }) {
    // Don't update local state optimistically for new tasks
    // Let the API response update via useEffect
    onAddTask?.(data);
  }

  const contactInitial: ContactFormData = {
    email: lead.email === "N/A" ? "" : lead.email,
    phone: lead.phone === "N/A" ? "" : lead.phone,
    countryCode: lead.countryCode === "N/A" ? "" : lead.countryCode,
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
      {onContactSave && (
        <EditContactDialog open={editContactOpen} onOpenChange={setEditContactOpen} initial={contactInitial} onSave={onContactSave} />
      )}
      {onAddTask && (
        <AddTaskDialog open={addTaskOpen} onOpenChange={setAddTaskOpen} onAdd={handleAddLocalTask} teamMembers={teamMembers} />
      )}
      {onEditReminder && (
        <EditReminderDialog
          key={`${isAddingReminder ? "add" : "edit"}-${reminderInitial.title}-${reminderInitial.date}`}
          open={editReminderOpen}
          onOpenChange={setEditReminderOpen}
          initial={reminderInitial}
          onSave={onEditReminder}
          teamMembers={teamMembers}
          isAdding={isAddingReminder}
        />
      )}
      
      {/* Product and Tag create dialogs - rendered at top level for proper centering */}
      {onProductAdd && (
        <AddProductContent
          isFormOpen={productFormOpen}
          onFormOpenChange={setProductFormOpen}
          onAdd={(d) => {
            onProductAdd(d);
            setAddProductOpen(false);
          }}
          renderFormOnly={true}
        />
      )}
      {onAddTag && (
        <AddTagContent
          isFormOpen={tagFormOpen}
          onFormOpenChange={setTagFormOpen}
          onAdd={(tagId, tagName) => {
            onAddTag(tagId, tagName);
            setAddTagOpen(false);
          }}
          renderFormOnly={true}
        />
      )}

      {/* ─── Layout ───────────────────────────────────────────────────────── */}
      <div style={{ transform: "scale(0.95)", transformOrigin: "top left", width: `${(1 / 0.95) * 100}%`, fontWeight: 500 }}>
        <div className="flex-1 overflow-auto p-1">
          {/* ─── Back Button ──────────────────────────────────────────────── */}
          <button
            type="button"
            onClick={onBack}
            className="mb-3 flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7"/>
            </svg>
            Back to Leads
          </button>

          <ProfileHero
            lead={lead}
            teamMembers={teamMembers}
            onStageChange={onStageChange}
            onPriorityChange={onPriorityChange}
            onWebsiteClick={onContactSave ? () => setEditContactOpen(true) : undefined}
            onSourceChange={onSourceChange}
            onAssigneeChange={onAssigneeChange}
            onAddTag={onAddTag}
          />

          <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(220px,0.8fr)_minmax(420px,1.7fr)_minmax(220px,0.8fr)]">
            <ProfileLeftColumn
              lead={lead}
              onEditContact={onContactSave ? () => setEditContactOpen(true) : undefined}
              onAddProduct={onProductAdd ? handleLeftColumnAddProduct : undefined}
              onAddTag={onAddTag ? handleLeftColumnAddTag : undefined}
              addProductOpen={addProductOpen}
              setAddProductOpen={setAddProductOpen}
              productFormOpen={productFormOpen}
              setProductFormOpen={setProductFormOpen}
              onProductAdd={onProductAdd ? (d) => {
                onProductAdd(d);
                setAddProductOpen(false);
              } : undefined}
              addTagOpen={addTagOpen}
              setAddTagOpen={setAddTagOpen}
              tagFormOpen={tagFormOpen}
              setTagFormOpen={setTagFormOpen}
              onTagAdd={onAddTag ? (tagId, tagName) => {
                onAddTag(tagId, tagName);
                setAddTagOpen(false);
              } : undefined}
              onRemoveTag={onRemoveTag}
              onRemoveProduct={onRemoveProduct}
              changePipelineOpen={changePipelineOpen}
              setChangePipelineOpen={setChangePipelineOpen}
              onStageSelect={onChangePipeline ? (stage) => onChangePipeline({ pipeline: lead.pipeline, stage }) : undefined}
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
                localTasks={tasks}
                timeline={timeline}
                notes={notes}
                newNote={newNote}
                reminders={reminders}
                onTabChange={onTabChange}
                onToggleTask={onToggleTask ? handleToggleTask : undefined}
                onAddTask={onAddTask ? () => setAddTaskOpen(true) : undefined}
                onNewNoteChange={setNewNote}
                onAddNote={onAddNote ? handleAddNote : undefined}
                onToggleReminder={onToggleReminder ? handleToggleReminder : undefined}
                onAddReminder={onEditReminder ? handleOpenAddReminder : undefined}
              />
            </div>

            <ProfileRightColumn
              lead={lead}
              priority={priority}
              localTasks={tasks}
              reminders={reminders}
              onPriorityChange={onPriorityChange}
              onToggleTask={onToggleTask ? handleToggleTask : undefined}
              onToggleReminder={onToggleReminder ? handleToggleReminder : undefined}
              onAddTask={onAddTask ? () => setAddTaskOpen(true) : undefined}
              onAddTag={onAddTag ? handleQuickActionAddTag : undefined}
              onAddProduct={onProductAdd ? handleQuickActionAddProduct : undefined}
              onAddNote={onAddNote ? handleQuickActionAddNote : undefined}
              onAddReminder={onEditReminder ? handleOpenAddReminder : undefined}
              onChangePipeline={onChangePipeline ? () => setChangePipelineOpen(true) : undefined}
              onQuickAction={onQuickAction}
            />
          </div>
        </div>
      </div>
    </>
  );
}


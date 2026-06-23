"use client";

import React, { useState } from "react";
import { ProfileHero } from "../profile/profile-hero";
import { ProfileLeftColumn } from "../profile/profile-left-column";
import { ProfileKpiBar, ProfileTabsPanel } from "../profile/profile-middle-column";
import { ProfileRightColumn } from "../profile/profile-right-column";
import {
  EditContactDialog,
  AddProductContent,
  AddTaskDialog,
  AddTagContent,
  EditReminderDialog,
} from "../profile/dialogs";

import { DealFormDialogPresenter } from "@/components/deals/presenters/deal-form-dialog.presenter";
import type { DealProductRowValue } from "@/components/deals/presenters/deal-form-dialog.presenter";
import type { UIDeal, DealStage } from "@/types";
import { DEAL_STAGES } from "@/types";
import type {
  Task,
  ReminderItem,
  NoteItem,
  TimelineGroup,
  Priority,
  DealInfo,
  ActiveTab,
  ContactFormData,
  ProductFormData,
  TaskFormData,
  ReminderFormData,
} from "../profile/types";

interface DealDetailPresenterProps {
  deal: UIDeal;
  leadInfo: DealInfo;
  tasks: Task[];
  reminders: ReminderItem[];
  notes: NoteItem[];
  timeline: TimelineGroup[];
  priority: Priority;
  onPriorityChange?: (p: Priority) => void;
  onToggleTask?: (id: string) => void;
  onToggleReminder?: (id: string) => void;
  onAddTask?: (data: TaskFormData) => void;
  onAddReminder?: (data: ReminderFormData) => void;
  onAddNote?: (content: string) => void;
  onAddTag?: (tagId: string, name: string) => void;
  onRemoveTag?: (tagId: string) => void;
  onProductAdd?: (data: ProductFormData) => void;
  onRemoveProduct?: (productId: string) => void;

  isLoading: boolean;
  error: unknown;
  teamMembers: { id: string; name: string; role?: string }[];
  contacts: { id: string; name: string }[];
  productOptions: { id: string; name: string; price: string; currency: string }[];
  onAssigneeChange?: (memberId: string | null) => void;
  onStageChange?: (stage: DealStage) => void;
  onSourceChange?: (source: string) => void;
  onBack?: () => void;
  onContactSave?: (data: ContactFormData) => Promise<void>;
  onSaveDeal?: () => Promise<void>;
  isSavingDeal: boolean;

  // Form states for Edit Dialog
  isEditOpen: boolean;
  setIsEditOpen: (open: boolean) => void;
  formTitle: string;
  onFormTitleChange: (v: string) => void;
  formAmount: string;
  onFormAmountChange: (v: string) => void;
  formCurrency: string;
  onFormCurrencyChange: (v: string) => void;
  formProbability: string;
  onFormProbabilityChange: (v: string) => void;
  formCloseDate: string;
  onFormCloseDateChange: (v: string) => void;
  formContact: string;
  onFormContactChange: (v: string) => void;
  formAssignedTo: string;
  onFormAssignedToChange: (v: string) => void;
  formNotes: string;
  onFormNotesChange: (v: string) => void;
  formStage: DealStage;
  onFormStageChange: (v: DealStage) => void;
  formLostReason: string;
  onFormLostReasonChange: (v: string) => void;
  formProducts: DealProductRowValue[];
  onFormProductsChange: (v: DealProductRowValue[]) => void;
  initFormForEdit: () => void;
}

const TABS: ActiveTab[] = ["Overview", "Notes", "Reminders", "Tasks", "Activity Log"];



export function DealDetailPresenter({
  deal,
  leadInfo,
  tasks,
  reminders,
  notes,
  timeline,
  priority,
  onPriorityChange,
  onToggleTask,
  onToggleReminder,
  onAddTask,
  onAddReminder,
  onAddNote,
  onAddTag,
  onRemoveTag,
  onProductAdd,
  onRemoveProduct,

  teamMembers,
  contacts,
  productOptions,
  onAssigneeChange,
  onStageChange,
  onSourceChange,
  onBack,
  onContactSave,
  onSaveDeal,
  isSavingDeal,

  isEditOpen,
  setIsEditOpen,
  formTitle,
  onFormTitleChange,
  formAmount,
  onFormAmountChange,
  formCurrency,
  onFormCurrencyChange,
  formProbability,
  onFormProbabilityChange,
  formCloseDate,
  onFormCloseDateChange,
  formContact,
  onFormContactChange,
  formAssignedTo,
  onFormAssignedToChange,
  formNotes,
  onFormNotesChange,
  formStage,
  onFormStageChange,
  formLostReason,
  onFormLostReasonChange,
  formProducts,
  onFormProductsChange,
}: DealDetailPresenterProps) {
  // Dialog Open States
  const [editContactOpen, setEditContactOpen] = useState(false);
  const [addProductOpen, setAddProductOpen] = useState(false);
  const [addTagOpen, setAddTagOpen] = useState(false);
  const [addTaskOpen, setAddTaskOpen] = useState(false);
  const [changePipelineOpen, setChangePipelineOpen] = useState(false);
  const [editReminderOpen, setEditReminderOpen] = useState(false);
  const [isAddingReminder, setIsAddingReminder] = useState(false);
  const [productFormOpen, setProductFormOpen] = useState(false); 
  const [tagFormOpen, setTagFormOpen] = useState(false);

  // Tab State
  const [activeTab, setActiveTab] = useState<ActiveTab>("Overview");

  // Local state for Note text area
  const [newNoteText, setNewNoteText] = useState("");

  const handleOpenAddReminder = () => {
    setIsAddingReminder(true);
    setEditReminderOpen(true);
  };

  const handleAddLocalNote = () => {
    if (!newNoteText.trim()) return;
    onAddNote?.(newNoteText);
    setNewNoteText("");
  };

  const handleQuickActionAddTag = () => {
    setTagFormOpen(true);
  };

  const handleQuickActionAddProduct = () => {
    setProductFormOpen(true);
  };

  const handleQuickActionAddNote = () => {
    setActiveTab("Notes");
  };

  const contactInitial: ContactFormData = {
    email: leadInfo.email === "N/A" ? "" : leadInfo.email,
    phone: leadInfo.phone === "N/A" ? "" : leadInfo.phone,
    countryCode: leadInfo.countryCode ?? "+91",
    company: leadInfo.company === "N/A" ? "" : leadInfo.company,
    website: leadInfo.website === "N/A" ? "" : leadInfo.website,
    source: leadInfo.source === "Database" ? "" : leadInfo.source,
  };

  const reminderInitial = isAddingReminder
    ? { title: "", date: "", description: "", assigned_to: "" }
    : {
        title: leadInfo.reminder.title,
        date: leadInfo.reminder.date,
        description: leadInfo.reminder.description,
        assigned_to: "",
      };

  return (
    <>
      {/* ─── Dialogs ──────────────────────────────────────────────────────── */}
      {onContactSave && (
        <EditContactDialog
          open={editContactOpen}
          onOpenChange={setEditContactOpen}
          initial={contactInitial}
          onSave={onContactSave}
        />
      )}

      {onAddTask && (
        <AddTaskDialog
          open={addTaskOpen}
          onOpenChange={setAddTaskOpen}
          onAdd={onAddTask}
          teamMembers={teamMembers}
        />
      )}

      {onAddReminder && (
        <EditReminderDialog
          key={`${isAddingReminder ? "add" : "edit"}-${reminderInitial.title}-${reminderInitial.date}`}
          open={editReminderOpen}
          onOpenChange={setEditReminderOpen}
          initial={reminderInitial}
          onSave={onAddReminder}
          teamMembers={teamMembers}
          isAdding={isAddingReminder}
        />
      )}

      {onSaveDeal && (
        <DealFormDialogPresenter
        isOpen={isEditOpen}
        onOpenChange={setIsEditOpen}
        deal={deal}
        formTitle={formTitle}
        onFormTitleChange={onFormTitleChange}
        formAmount={formAmount}
        onFormAmountChange={onFormAmountChange}
        formCurrency={formCurrency}
        onFormCurrencyChange={onFormCurrencyChange}
        formProbability={formProbability}
        onFormProbabilityChange={onFormProbabilityChange}
        formCloseDate={formCloseDate}
        onFormCloseDateChange={onFormCloseDateChange}
        formContact={formContact}
        onFormContactChange={onFormContactChange}
        formAssignedTo={formAssignedTo}
        onFormAssignedToChange={onFormAssignedToChange}
        formNotes={formNotes}
        onFormNotesChange={onFormNotesChange}
        formStage={formStage}
        onFormStageChange={onFormStageChange}
        formLostReason={formLostReason}
        onFormLostReasonChange={onFormLostReasonChange}
        formProducts={formProducts}
        stages={DEAL_STAGES}
        contacts={contacts}
        teamMembers={teamMembers}
        productOptions={productOptions}
        onAddProduct={() => onFormProductsChange([...formProducts, { product_id: "", quantity: 1, unit_price: "", discount: "", note: "" }])}
        onRemoveProduct={(idx) => onFormProductsChange(formProducts.filter((_, i) => i !== idx))}
        onProductChange={(idx, field, value) => {
          const next = [...formProducts];
          next[idx] = { ...next[idx], [field]: value };
          onFormProductsChange(next);
        }}
        onSubmit={onSaveDeal}
        isSubmitting={isSavingDeal}
      />
      )}



      {/* Product and Tag create Dialogs for quick action popups */}
      {onProductAdd && productFormOpen && (
        <AddProductContent
          isFormOpen={productFormOpen}
          onFormOpenChange={setProductFormOpen}
          onAdd={(data) => {
            onProductAdd(data);
            setAddProductOpen(false);
            setProductFormOpen(false);
          }}
          renderFormOnly={true}
        />
      )}

      {onAddTag && tagFormOpen && (
        <AddTagContent
          isFormOpen={tagFormOpen}
          onFormOpenChange={setTagFormOpen}
          onAdd={(tagId, tagName) => {
            onAddTag(tagId, tagName);
            setAddTagOpen(false);
            setTagFormOpen(false);
          }}
          renderFormOnly={true}
        />
      )}

      {/* ─── Layout Container ─────────────────────────────────────────────── */}
      <div style={{ transform: "scale(0.95)", transformOrigin: "top left", width: "105.26%", fontWeight: 500 }}>
        <div className="flex-1 overflow-auto p-1">
          <button
            type="button"
            onClick={onBack}
            className="mb-3 flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7"/>
            </svg>
            Back to Deals
          </button>

          {/* Hero Header */}
          <ProfileHero
            lead={leadInfo}
            teamMembers={teamMembers}
            onStageChange={onStageChange}
            onPriorityChange={onPriorityChange}
            onWebsiteClick={onContactSave ? () => setEditContactOpen(true) : undefined}
            onSourceChange={onSourceChange}
            onAssigneeChange={onAssigneeChange}
            onAddTag={onAddTag}
          />

          {/* Three Column Grid layout */}
          <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(220px,0.8fr)_minmax(420px,1.7fr)_minmax(220px,0.8fr)]">
            
            {/* Left Column */}
            <ProfileLeftColumn
              lead={leadInfo}
              onEditContact={onContactSave ? () => setEditContactOpen(true) : undefined}
              addProductOpen={addProductOpen}
              setAddProductOpen={setAddProductOpen}
              productFormOpen={productFormOpen}
              setProductFormOpen={setProductFormOpen}
              onProductAdd={onProductAdd ? (data) => {
                onProductAdd(data);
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
              onStageSelect={onStageChange ? (stage) => onStageChange(stage as DealStage) : undefined}
            />

            {/* Middle Column */}
            <div className="flex min-w-0 flex-col gap-3">
              <ProfileKpiBar
                lastContacted={leadInfo.lastContacted}
                nextFollowUp={leadInfo.nextFollowUp}
                engagement={leadInfo.engagement}
                activity={leadInfo.activity}
              />
              <ProfileTabsPanel
                tabs={TABS}
                activeTab={activeTab}
                localTasks={tasks}
                timeline={timeline}
                notes={notes}
                newNote={newNoteText}
                reminders={reminders}
                onTabChange={setActiveTab}
                onToggleTask={onToggleTask}
                onAddTask={onAddTask ? () => setAddTaskOpen(true) : undefined}
                onNewNoteChange={setNewNoteText}
                onAddNote={onAddNote ? handleAddLocalNote : undefined}
                onToggleReminder={onToggleReminder}
                onAddReminder={onAddReminder ? handleOpenAddReminder : undefined}
              />
            </div>

            {/* Right Column */}
            <ProfileRightColumn
              lead={leadInfo}
              priority={priority}
              localTasks={tasks}
              reminders={reminders}
              onPriorityChange={onPriorityChange}
              onToggleTask={onToggleTask}
              onToggleReminder={onToggleReminder}
              onAddTask={onAddTask ? () => setAddTaskOpen(true) : undefined}
              onAddTag={onAddTag ? handleQuickActionAddTag : undefined}
              onAddProduct={onProductAdd ? handleQuickActionAddProduct : undefined}
              onAddNote={onAddNote ? handleQuickActionAddNote : undefined}
              onAddReminder={onAddReminder ? handleOpenAddReminder : undefined}
              onChangePipeline={onStageChange ? () => setChangePipelineOpen(true) : undefined}
            />

          </div>
        </div>
      </div>
    </>
  );
}


"use client";

import React, { useState } from "react";
import {
  ChevronDown,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

// Separated sub-components under deals profile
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
import { DEAL_STAGES, DEAL_STAGE_LABELS, DEAL_STAGE } from "@/types";
import type { Task, ReminderItem, NoteItem, TimelineGroup, Priority, DealInfo, ActiveTab, ContactFormData, ProductFormData } from "../profile/types";

interface DealDetailPresenterProps {
  deal: UIDeal;
  leadInfo: DealInfo;
  tasks: Task[];
  reminders: ReminderItem[];
  notes: NoteItem[];
  timeline: TimelineGroup[];
  priority: Priority;
  onPriorityChange: (p: Priority) => void;
  onToggleTask: (id: string) => void;
  onToggleReminder: (id: string) => void;
  onAddTask: (data: any) => void;
  onAddReminder: (data: any) => void;
  onAddNote: (content: string) => void;
  onAddTag: (tagId: string, name: string) => void;
  onRemoveTag: (tagId: string) => void;
  onProductAdd: (data: ProductFormData) => void;
  onRemoveProduct: (productId: string) => void;

  isLoading: boolean;
  error: any;
  teamMembers: { id: string; name: string; role?: string }[];
  contacts: { id: string; name: string }[];
  productOptions: { id: string; name: string; price: string; currency: string }[];
  onAssigneeChange: (memberId: string | null) => void;
  onStageChange: (stage: DealStage) => void;
  onContactSave: (data: { email: string; phone: string; company: string; website: string; source: string }) => Promise<void>;
  onSaveDeal: () => Promise<void>;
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

  isLoading,
  error,
  teamMembers,
  contacts,
  productOptions,
  onAssigneeChange,
  onStageChange,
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
  initFormForEdit,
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

  const handleEditClick = () => {
    initFormForEdit();
    setIsEditOpen(true);
  };

  const handleLeftColumnAddProduct = () => {
    setAddProductOpen(true);
  };

  const handleLeftColumnAddTag = () => {
    setAddTagOpen(true);
  };

  const handleOpenAddReminder = () => {
    setIsAddingReminder(true);
    setEditReminderOpen(true);
  };

  const handleAddLocalNote = () => {
    if (!newNoteText.trim()) return;
    onAddNote(newNoteText);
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
      <EditContactDialog
        open={editContactOpen}
        onOpenChange={setEditContactOpen}
        initial={contactInitial}
        onSave={(data) => onContactSave(data)}
      />

      <AddTaskDialog
        open={addTaskOpen}
        onOpenChange={setAddTaskOpen}
        onAdd={onAddTask}
        teamMembers={teamMembers}
      />

      <EditReminderDialog
        open={editReminderOpen}
        onOpenChange={setEditReminderOpen}
        initial={reminderInitial}
        onSave={onAddReminder}
        teamMembers={teamMembers}
        isAdding={isAddingReminder}
      />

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



      {/* Product and Tag create Dialogs for quick action popups */}
      {productFormOpen && (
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

      {tagFormOpen && (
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


          {/* Hero Header */}
          <ProfileHero
            lead={leadInfo}
            teamMembers={teamMembers}
            onStageChange={onStageChange}
            onPriorityChange={onPriorityChange}
            onWebsiteClick={() => setEditContactOpen(true)}
            onAssigneeChange={onAssigneeChange}
            onAddTag={onAddTag}
          />

          {/* Three Column Grid layout */}
          <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(220px,0.8fr)_minmax(420px,1.7fr)_minmax(220px,0.8fr)]">
            
            {/* Left Column */}
            <ProfileLeftColumn
              lead={leadInfo}
              onEditContact={() => setEditContactOpen(true)}
              onAddProduct={handleLeftColumnAddProduct}
              onChangePipeline={handleEditClick}
              onAddTag={handleLeftColumnAddTag}
              addProductOpen={addProductOpen}
              setAddProductOpen={setAddProductOpen}
              productFormOpen={productFormOpen}
              setProductFormOpen={setProductFormOpen}
              onProductAdd={(data) => {
                onProductAdd(data);
                setAddProductOpen(false);
              }}
              addTagOpen={addTagOpen}
              setAddTagOpen={setAddTagOpen}
              tagFormOpen={tagFormOpen}
              setTagFormOpen={setTagFormOpen}
              onTagAdd={(tagId, tagName) => {
                onAddTag(tagId, tagName);
                setAddTagOpen(false);
              }}
              onRemoveTag={onRemoveTag}
              onRemoveProduct={onRemoveProduct}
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
                onAddTask={() => setAddTaskOpen(true)}
                onNewNoteChange={setNewNoteText}
                onAddNote={handleAddLocalNote}
                onToggleReminder={onToggleReminder}
                onAddReminder={handleOpenAddReminder}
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
              onAddTask={() => setAddTaskOpen(true)}
              onAddTag={handleQuickActionAddTag}
              onAddProduct={handleQuickActionAddProduct}
              onAddNote={handleQuickActionAddNote}
              onAddReminder={handleOpenAddReminder}
              onChangePipeline={handleEditClick}
            />

          </div>
        </div>
      </div>
    </>
  );
}
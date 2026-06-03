"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type {
  ContactFormData,
  ProductFormData,
  TaskFormData,
  PipelineFormData,
  ReminderFormData,
} from "./types";

// ─── Edit Contact ─────────────────────────────────────────────────────────────

interface EditContactDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial: ContactFormData;
  onSave: (data: ContactFormData) => void;
}

export function EditContactDialog({
  open,
  onOpenChange,
  initial,
  onSave,
}: EditContactDialogProps) {
  const [form, setForm] = useState<ContactFormData>(initial);

  const field = (key: keyof ContactFormData) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((prev) => ({ ...prev, [key]: e.target.value })),
  });

  function handleSave() {
    onSave(form);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Contact Info</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="grid gap-1.5">
            <Label htmlFor="ci-email">Email</Label>
            <Input id="ci-email" type="email" placeholder="name@example.com" {...field("email")} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="ci-phone">Phone</Label>
            <Input id="ci-phone" type="tel" placeholder="+91 00000 00000" {...field("phone")} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="ci-company">Company</Label>
            <Input id="ci-company" placeholder="Acme Inc." {...field("company")} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="ci-website">Website</Label>
            <Input id="ci-website" type="url" placeholder="https://example.com" {...field("website")} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="ci-source">Source</Label>
            <Input id="ci-source" placeholder="Facebook Ads, Referral…" {...field("source")} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" type="button" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="button" onClick={handleSave}>Save changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Add Product ──────────────────────────────────────────────────────────────

interface AddProductDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (data: ProductFormData) => void;
}

export function AddProductDialog({ open, onOpenChange, onAdd }: AddProductDialogProps) {
  const empty: ProductFormData = { name: "", price: "", notes: "" };
  const [form, setForm] = useState<ProductFormData>(empty);

  const field = (key: keyof ProductFormData) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((prev) => ({ ...prev, [key]: e.target.value })),
  });

  function handleAdd() {
    if (!form.name.trim()) return;
    onAdd(form);
    setForm(empty);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader><DialogTitle>Add Product</DialogTitle></DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="grid gap-1.5">
            <Label htmlFor="ap-name">Product name <span className="text-destructive">*</span></Label>
            <Input id="ap-name" placeholder="e.g. CRM Pro Plan" {...field("name")} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="ap-price">Price / Value</Label>
            <Input id="ap-price" placeholder="e.g. ₹5,000 / month" {...field("price")} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="ap-notes">Notes</Label>
            <Input id="ap-notes" placeholder="Any additional details…" {...field("notes")} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" type="button" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="button" onClick={handleAdd} disabled={!form.name.trim()}>Add product</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Add Task ─────────────────────────────────────────────────────────────────

interface AddTaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (data: TaskFormData) => void;
  teamMembers?: { id: string; name: string }[];
}

export function AddTaskDialog({ open, onOpenChange, onAdd, teamMembers = [] }: AddTaskDialogProps) {
  const empty = { name: "", due: "", description: "", priority: "medium", assigned_to: "" };
  const [form, setForm] = useState<TaskFormData>(empty);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader><DialogTitle>Add Task</DialogTitle></DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="grid gap-1.5">
            <Label>Task name <span className="text-destructive">*</span></Label>
            <Input placeholder="e.g. Follow up call" value={form.name} onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))} />
          </div>
          <div className="grid gap-1.5">
            <Label>Description</Label>
            <Input placeholder="Additional details..." value={form.description || ""} onChange={(e) => setForm(p => ({ ...p, description: e.target.value }))} />
          </div>
          <div className="grid gap-1.5">
            <Label>Due date</Label>
            <Input type="date" value={form.due} onChange={(e) => setForm(p => ({ ...p, due: e.target.value }))} />
          </div>
          <div className="grid gap-1.5">
            <Label>Priority</Label>
            <select
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              value={form.priority || "medium"}
              onChange={(e) => setForm(p => ({ ...p, priority: e.target.value }))}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          {teamMembers.length > 0 && (
            <div className="grid gap-1.5">
              <Label>Assign to</Label>
              <select
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                value={form.assigned_to || ""}
                onChange={(e) => setForm(p => ({ ...p, assigned_to: e.target.value }))}
              >
                <option value="">Unassigned</option>
                {teamMembers.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={() => { if (form.name.trim()) { onAdd(form); setForm(empty); onOpenChange(false); } }} disabled={!form.name.trim()}>Add task</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Change Pipeline ──────────────────────────────────────────────────────────

interface ChangePipelineDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial: PipelineFormData;
  onSave: (data: PipelineFormData) => void;
}

export function ChangePipelineDialog({ open, onOpenChange, initial, onSave }: ChangePipelineDialogProps) {
  const [form, setForm] = useState<PipelineFormData>(initial);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader><DialogTitle>Change Pipeline &amp; Stage</DialogTitle></DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="grid gap-1.5">
            <Label>Pipeline</Label>
            <Input value={form.pipeline} onChange={(e) => setForm(p => ({ ...p, pipeline: e.target.value }))} />
          </div>
          <div className="grid gap-1.5">
            <Label>Stage</Label>
            <Input value={form.stage} onChange={(e) => setForm(p => ({ ...p, stage: e.target.value }))} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={() => { onSave(form); onOpenChange(false); }}>Save changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Add Tag ──────────────────────────────────────────────────────────────────

interface AddTagDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (tag: string) => void;
}

export function AddTagDialog({ open, onOpenChange, onAdd }: AddTagDialogProps) {
  const [tag, setTag] = useState("");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader><DialogTitle>Add Tag</DialogTitle></DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="grid gap-1.5">
            <Label>Tag Name <span className="text-destructive">*</span></Label>
            <Input placeholder="e.g. VIP" value={tag} onChange={e => setTag(e.target.value)} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={() => { if (tag.trim()) { onAdd(tag); setTag(""); onOpenChange(false); } }} disabled={!tag.trim()}>Add Tag</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Edit Reminder ────────────────────────────────────────────────────────────

interface EditReminderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial: ReminderFormData;
  onSave: (data: ReminderFormData) => void;
  teamMembers?: { id: string; name: string }[];
  isAdding?: boolean;
}

export function EditReminderDialog({ open, onOpenChange, initial, onSave, teamMembers = [], isAdding = false }: EditReminderDialogProps) {
  const [form, setForm] = useState(initial);
  
  // Update form when initial values change or when dialog opens
  useEffect(() => {
    if (open) {
      setForm(initial);
    }
  }, [open, initial]);
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader><DialogTitle>{isAdding ? 'Add Reminder' : 'Edit Reminder'}</DialogTitle></DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="grid gap-1.5">
            <Label>Title <span className="text-destructive">*</span></Label>
            <Input placeholder="e.g. Follow-up call" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} />
          </div>
          <div className="grid gap-1.5">
            <Label>Description</Label>
            <Input placeholder="Additional details..." value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
          </div>
          <div className="grid gap-1.5">
            <Label>Date & Time <span className="text-destructive">*</span></Label>
            <Input type="datetime-local" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} />
          </div>
          {teamMembers.length > 0 && (
            <div className="grid gap-1.5">
              <Label>Assign to</Label>
              <select
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                value={form.assigned_to || ""}
                onChange={(e) => setForm(p => ({ ...p, assigned_to: e.target.value }))}
              >
                <option value="">Unassigned</option>
                {teamMembers.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={() => { if (form.title.trim()) { onSave(form); onOpenChange(false); } }} disabled={!form.title.trim()}>Save Reminder</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

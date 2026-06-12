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
import { Loader2 } from "lucide-react";
import type {
  ContactFormData,
  ProductFormData,
  TaskFormData,
  PipelineFormData,
  ReminderFormData,
} from "./types";
import { useProducts, useCreateProduct } from "@/hooks/use-product";
import { useOrgStore } from "@/stores/org-store";
import { useAuthStore } from "@/stores/auth-store";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ProductFormDialogPresenter } from "@/components/products/presenters/product-form-dialog.presenter";
import { useCategories } from "@/hooks/use-category";
import { TagFormDialogPresenter } from "@/components/tags/presenters/tag-form-dialog.presenter";
import { useTags, useCreateTag } from "@/hooks/use-tag";
import { TAG_COLORS } from "@/constants/tags";
import { LEAD_STATUS } from "@/types/lead/lead.constants";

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

// ─── Add Product Content (used inside PopoverContent in profile-left-column) ──

interface AddProductContentProps {
  onAdd: (data: ProductFormData) => void;
  isFormOpen: boolean;
  onFormOpenChange: (val: boolean) => void;
  renderFormOnly?: boolean;
  onPopoverClose?: () => void;
}

export function AddProductContent({
  onAdd,
  isFormOpen,
  onFormOpenChange,
  renderFormOnly = false,
  onPopoverClose,
}: AddProductContentProps) {
  const activeOrg = useOrgStore((state) => state.activeOrg);
  const orgId = activeOrg?.id || "";
  
  const productsQuery = useProducts(orgId);
  const products = productsQuery.data?.products || [];
  const isLoading = productsQuery.isLoading;
  
  const categoriesQuery = useCategories(orgId);
  const categories = categoriesQuery.data?.categories || [];
  
  const createProduct = useCreateProduct(orgId);
  
  const [formName, setFormName] = useState("");
  const [formSku, setFormSku] = useState("");
  const [formPrice, setFormPrice] = useState("");
  const [formCurrency, setFormCurrency] = useState("INR");
  const [formUnit, setFormUnit] = useState("");
  const [formTaxRate, setFormTaxRate] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formCategoryId, setFormCategoryId] = useState<string | null>(null);
  const [formIsRecurring, setFormIsRecurring] = useState(false);
  const [formBillingCycle, setFormBillingCycle] = useState<string | null>(null);
  const [formTrialDays, setFormTrialDays] = useState("");
  const [formStockQty, setFormStockQty] = useState("");
  const [formImageUrl, setFormImageUrl] = useState("");
  const [formIsActive, setFormIsActive] = useState(true);
  
  const handleSaveProduct = async () => {
    try {
      await createProduct.mutateAsync({
        name: formName,
        sku: formSku,
        price: Number(formPrice),
        currency: formCurrency,
        unit: formUnit || undefined,
        tax_rate: formTaxRate ? Number(formTaxRate) : undefined,
        description: formDescription || undefined,
        category_id: formCategoryId,
        is_recurring: formIsRecurring,
        billing_cycle: formBillingCycle || undefined,
        trial_days: formTrialDays ? Number(formTrialDays) : undefined,
        stock_qty: formStockQty ? Number(formStockQty) : undefined,
        image_url: formImageUrl || undefined,
        is_active: formIsActive,
      });
      await productsQuery.refetch();
      onFormOpenChange(false);
      setFormName(""); setFormSku(""); setFormPrice("");
      setFormDescription(""); setFormCategoryId(null);
    } catch (error) {
      console.error(error);
    }
  };

  // renderFormOnly = just render the dialog, no list UI
  if (renderFormOnly) {
    return (
      <ProductFormDialogPresenter
        isOpen={isFormOpen}
        onOpenChange={onFormOpenChange}
        product={null}
        categories={categories}
        formName={formName}
        formSku={formSku}
        formPrice={formPrice}
        formCurrency={formCurrency}
        formUnit={formUnit}
        formTaxRate={formTaxRate}
        formDescription={formDescription}
        formCategoryId={formCategoryId}
        formIsRecurring={formIsRecurring}
        formBillingCycle={formBillingCycle}
        formTrialDays={formTrialDays}
        formStockQty={formStockQty}
        formImageUrl={formImageUrl}
        formIsActive={formIsActive}
        onFormNameChange={setFormName}
        onFormSkuChange={setFormSku}
        onFormPriceChange={setFormPrice}
        onFormCurrencyChange={setFormCurrency}
        onFormUnitChange={setFormUnit}
        onFormTaxRateChange={setFormTaxRate}
        onFormDescriptionChange={setFormDescription}
        onFormCategoryIdChange={setFormCategoryId}
        onFormIsRecurringChange={setFormIsRecurring}
        onFormBillingCycleChange={setFormBillingCycle}
        onFormTrialDaysChange={setFormTrialDays}
        onFormStockQtyChange={setFormStockQty}
        onFormImageUrlChange={setFormImageUrl}
        onFormIsActiveChange={setFormIsActive}
        onSubmit={handleSaveProduct}
        isSubmitting={createProduct.isPending}
      />
    );
  }

  return (
    <div className="p-3 space-y-2">
      <Button
        variant="heroOutline"
        className="w-full"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onFormOpenChange(true);
          onPopoverClose?.();
        }}
      >
        + Create Product
      </Button>
      <ScrollArea className="h-64">
        {isLoading ? (
          <div className="flex items-center justify-center h-32 gap-2 text-sm text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" />
            Loading...
          </div>
        ) : products.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-sm text-muted-foreground">
            No products available
          </div>
        ) : (
          <div className="space-y-0.5 pr-2">
            {products.map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={() => onAdd({ name: product.name, price: String(product.price), notes: "", product_id: product.id })}
                className="w-full text-left px-3 py-2 rounded-md hover:bg-muted dark:hover:bg-slate-700 transition-colors border-b-2 border-border last:border-b-0"
              >
                <div className="font-medium text-sm text-foreground dark:text-slate-50">
                  {product.name}
                </div>
              </button>
            ))}
          </div>
        )}
      </ScrollArea>
      <div className="text-xs text-muted-foreground dark:text-slate-400 border-t border-border dark:border-slate-700 pt-2">
        Click a product to add it to this lead
      </div>
    </div>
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
  const defaultForm: TaskFormData = { name: "Follow-up call", due: "", description: "", priority: "medium", assigned_to: "" };
  const [form, setForm] = useState<TaskFormData>(defaultForm);

  // Reset to default every time the dialog opens
  useEffect(() => {
    if (open) setForm(defaultForm);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader><DialogTitle>Add Task</DialogTitle></DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="grid gap-1.5">
            <Label>Task name <span className="text-destructive">*</span></Label>
            <Input placeholder="e.g. Follow-up call" value={form.name} onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))} />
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
          <Button onClick={() => { if (form.name.trim()) { onAdd(form); setForm(defaultForm); onOpenChange(false); } }} disabled={!form.name.trim()}>Add task</Button>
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
        <DialogHeader><DialogTitle>Change Stage</DialogTitle></DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="grid gap-1.5">
            <Label>Stage</Label>
            <select
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              value={form.stage}
              onChange={(e) => setForm(p => ({ ...p, stage: e.target.value }))}
            >
              {Object.entries(LEAD_STATUS).map(([key, value]) => (
                <option key={value} value={value}>
                  {key.charAt(0) + key.slice(1).toLowerCase()}
                </option>
              ))}
            </select>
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

// ─── Add Tag Content (used inside PopoverContent in profile-left-column) ──────

interface AddTagContentProps {
  onAdd: (tagId: string, tagName: string) => void; // Pass both ID and name
  isFormOpen: boolean;
  onFormOpenChange: (val: boolean) => void;
  renderFormOnly?: boolean;
  onPopoverClose?: () => void;
}

export function AddTagContent({
  onAdd,
  isFormOpen,
  onFormOpenChange,
  renderFormOnly = false,
  onPopoverClose,
}: AddTagContentProps) {
  const activeOrg = useOrgStore((state) => state.activeOrg);
  const orgId = activeOrg?.id || "";
  
  const tagsQuery = useTags(orgId);
  const tags = tagsQuery.data?.tags || [];
  const isLoading = tagsQuery.isLoading;
  
  const createTag = useCreateTag(orgId);
  
  const [formName, setFormName] = useState("");
  const [formColor, setFormColor] = useState(TAG_COLORS[0]);
  const [formDescription, setFormDescription] = useState("");
  
  const handleSaveTag = async () => {
    await createTag.mutateAsync({
      name: formName.trim(),
      slug: formName.toLowerCase().replace(/\s+/g, "-"),
      color: formColor,
      description: formDescription || undefined,
    });
    await tagsQuery.refetch();
    setFormName("");
    setFormDescription("");
    onFormOpenChange(false);
  };

  if (renderFormOnly) {
    return (
      <TagFormDialogPresenter
        isOpen={isFormOpen}
        onOpenChange={onFormOpenChange}
        tag={null}
        formName={formName}
        formColor={formColor}
        formDescription={formDescription}
        onFormNameChange={setFormName}
        onFormColorChange={setFormColor}
        onFormDescriptionChange={setFormDescription}
        onSubmit={handleSaveTag}
        isSubmitting={createTag.isPending}
      />
    );
  }

  return (
    <div className="p-3 space-y-2">
      <Button
        variant="heroOutline"
        className="w-full"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onFormOpenChange(true);
          onPopoverClose?.();
        }}
      >
        + Create Tag
      </Button>
      <ScrollArea className="h-56">
        {isLoading ? (
          <div className="flex items-center justify-center h-24 gap-2 text-sm text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" />
            Loading...
          </div>
        ) : tags.length === 0 ? (
          <div className="flex items-center justify-center h-24 text-sm text-muted-foreground">
            No tags available
          </div>
        ) : (
          <div className="space-y-0.5 pr-2">
            {tags.map((tag) => (
              <button
                key={tag.id}
                type="button"
                onClick={() => onAdd(tag.id, tag.name)}
                className="w-full text-left px-3 py-2 rounded-md hover:bg-muted dark:hover:bg-slate-700 transition-colors border-b-2 border-border last:border-b-0"
              >
                <div className="flex items-center gap-2">
                  {tag.color && (
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: tag.color }}
                    />
                  )}
                  <span className="font-medium text-sm text-foreground dark:text-slate-50">
                    {tag.name}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </ScrollArea>
      <div className="text-xs text-muted-foreground dark:text-slate-400 border-t border-border dark:border-slate-700 pt-2">
        Click a tag to add it to this lead
      </div>
    </div>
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
  const currentUser = useAuthStore((state) => state.user);
  const [form, setForm] = useState(initial);
  
  // Update form when initial values change or when dialog opens
  useEffect(() => {
    if (open) {
      // When adding a new reminder, auto-assign to current user
      if (isAdding && currentUser) {
        setForm({ ...initial, assigned_to: currentUser.id });
      } else {
        setForm(initial);
      }
    }
  }, [open, initial, isAdding, currentUser]);
  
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
          {/* Show who is adding — read-only, auto-assigned to current user */}
          <div className="grid gap-1.5">
            <Label>{isAdding ? 'Added by' : 'Assigned to'}</Label>
            <div className="flex items-center gap-2 h-9 px-3 rounded-md border border-input bg-muted/40 text-sm text-foreground">
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-primary/15 text-primary text-[10px] font-semibold shrink-0">
                {(currentUser?.name ?? (isAdding ? 'You' : (teamMembers.find(m => m.id === form.assigned_to)?.name ?? 'Unassigned')))[0]?.toUpperCase()}
              </span>
              <span className="truncate">
                {isAdding
                  ? (currentUser?.name ?? 'You')
                  : (teamMembers.find(m => m.id === form.assigned_to)?.name ?? 'Unassigned')}
              </span>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={() => { if (form.title.trim()) { onSave(form); onOpenChange(false); } }} disabled={!form.title.trim()}>Save Reminder</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


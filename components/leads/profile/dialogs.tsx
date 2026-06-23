"use client";

import { useState } from "react";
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
import { DateTimePicker } from "@/components/shared/date-time-picker";
import { Loader2, Plus, Package, Tag } from "lucide-react";
import { SearchableCountryCode } from "@/components/ui/searchable-country-code";
import { COUNTRY_CODES } from "@/config/constants";
import {
  formatPhoneForStorage,
  getDefaultPhoneConfig,
  parsePhoneNumber,
  type PhoneConfig,
} from "@/lib/utils/phone";
import type {
  ContactFormData,
  ProductFormData,
  TaskFormData,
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
  const formKey = open
    ? `${initial.email}-${initial.phone}-${initial.countryCode}-${initial.company}-${initial.website}-${initial.source}`
    : "closed";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <EditContactDialogFields
          key={formKey}
          initial={initial}
          onOpenChange={onOpenChange}
          onSave={onSave}
        />
      </DialogContent>
    </Dialog>
  );
}

function EditContactDialogFields({
  initial,
  onOpenChange,
  onSave,
}: {
  initial: ContactFormData;
  onOpenChange: (open: boolean) => void;
  onSave: (data: ContactFormData) => void;
}) {
  const [form, setForm] = useState<ContactFormData>(initial);
  const initialPhone = (() => {
    const dialCode = initial.countryCode
      ? initial.countryCode.startsWith("+")
        ? initial.countryCode
        : `+${initial.countryCode}`
      : "";
    const fullPhone = initial.phone.startsWith("+")
      ? initial.phone
      : dialCode
        ? `${dialCode}${initial.phone}`
        : initial.phone;

    return parsePhoneNumber(fullPhone);
  })();
  const [phone, setPhone] = useState(initialPhone.phoneNumber);
  const [phoneConfig, setPhoneConfig] = useState<PhoneConfig>(() => getDefaultPhoneConfig(initialPhone.countryCode));

  const field = (key: keyof ContactFormData) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((prev) => ({ ...prev, [key]: e.target.value })),
  });

  function handleSave() {
    onSave({
      ...form,
      phone: formatPhoneForStorage(phone, phoneConfig.dialCode) ?? "",
      countryCode: phoneConfig.dialCode,
    });
    onOpenChange(false);
  }

  return (
    <>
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
            <div className="flex gap-2">
              <div className="w-28 flex-shrink-0">
                <SearchableCountryCode
                  options={COUNTRY_CODES}
                  value={phoneConfig.countryCode}
                  onValueChange={(id, code) => {
                    setPhoneConfig({
                      ...getDefaultPhoneConfig(id),
                      countryCode: id,
                      dialCode: code,
                    });
                    setPhone("");
                  }}
                  className="!h-10 rounded-lg bg-transparent"
                />
              </div>
              <Input
                id="ci-phone"
                type="tel"
                inputMode="numeric"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={phoneConfig.placeholder}
                maxLength={phoneConfig.maxLength}
                className="h-10 flex-1 rounded-lg"
                onKeyDown={(e) => {
                  const allowed = /[0-9]/.test(e.key) ||
                    ["Backspace", "Delete", "Tab", "ArrowLeft", "ArrowRight"].includes(e.key);
                  if (!allowed) e.preventDefault();
                }}
              />
            </div>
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
    </>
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
    <div className="p-3 space-y-3">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
          <Package className="h-3.5 w-3.5" />
          Products
        </span>
        <Button
          type="button"
          variant="accent"
          className="gap-1.5 rounded-lg h-7 px-2.5 text-xs"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onFormOpenChange(true);
            onPopoverClose?.();
          }}
        >
          <Plus className="h-3.5 w-3.5" />
          Create Product
        </Button>
      </div>
      <ScrollArea className="h-56">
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
          <div className="grid gap-2 pr-2">
            {products.map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={() => onAdd({ name: product.name, price: String(product.price), notes: "", product_id: product.id })}
                className="w-full text-left px-3 py-2.5 rounded-lg border border-border hover:border-primary/40 hover:bg-primary/5 transition-colors"
              >
                <div className="font-medium text-sm text-foreground">
                  {product.name}
                </div>
              </button>
            ))}
          </div>
        )}
      </ScrollArea>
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
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <AddTaskDialogFields
          key={open ? "open" : "closed"}
          onOpenChange={onOpenChange}
          onAdd={onAdd}
          teamMembers={teamMembers}
        />
      </DialogContent>
    </Dialog>
  );
}

function AddTaskDialogFields({
  onOpenChange,
  onAdd,
  teamMembers,
}: {
  onOpenChange: (open: boolean) => void;
  onAdd: (data: TaskFormData) => void;
  teamMembers: { id: string; name: string }[];
}) {
  const defaultForm: TaskFormData = { name: "Follow-up call", due: "", description: "", priority: "medium", assigned_to: "" };
  const [form, setForm] = useState<TaskFormData>(defaultForm);

  return (
    <>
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
          <Label>Due date & time</Label>
          <DateTimePicker mode="datetime" value={form.due} onChange={(due) => setForm(p => ({ ...p, due }))} minDate={new Date()} />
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
        <Button onClick={() => { if (form.name.trim()) { onAdd(form); onOpenChange(false); } }} disabled={!form.name.trim()}>Add task</Button>
      </DialogFooter>
    </>
  );
}

// ─── Change Pipeline Content (used inside PopoverContent in profile-left-column) ──

interface ChangePipelineContentProps {
  currentStage: string;
  onSelect: (stage: string) => void;
  onPopoverClose?: () => void;
}

export function ChangePipelineContent({
  currentStage,
  onSelect,
  onPopoverClose,
}: ChangePipelineContentProps) {
  const stages = Object.entries(LEAD_STATUS).map(([key, value]) => ({
    label: key.charAt(0) + key.slice(1).toLowerCase(),
    value,
  }));

  return (
    <div className="p-3 space-y-3">
      <div className="text-xs font-semibold text-muted-foreground px-1">
        Select Stage
      </div>
      <ScrollArea className="h-56">
        <div className="grid gap-2 pr-2">
          {stages.map((stage) => (
            <button
              key={stage.value}
              type="button"
              onClick={() => {
                onSelect(stage.value);
                onPopoverClose?.();
              }}
              className={`w-full text-left px-3 py-2.5 rounded-lg border transition-colors ${
                currentStage.toLowerCase() === stage.value.toLowerCase()
                  ? "border-primary/40 bg-primary/10 text-primary font-semibold"
                  : "border-border hover:border-primary/40 hover:bg-primary/5"
              }`}
            >
              <span className="text-sm">{stage.label}</span>
            </button>
          ))}
        </div>
      </ScrollArea>
    </div>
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
    <div className="p-3 space-y-3">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
          <Tag className="h-3.5 w-3.5" />
          Tags
        </span>
        <Button
          type="button"
          variant="accent"
          className="gap-1.5 rounded-lg h-7 px-2.5 text-xs"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onFormOpenChange(true);
            onPopoverClose?.();
          }}
        >
          <Plus className="h-3.5 w-3.5" />
          Create Tag
        </Button>
      </div>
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
          <div className="grid gap-2 pr-2">
            {tags.map((tag) => (
              <button
                key={tag.id}
                type="button"
                onClick={() => onAdd(tag.id, tag.name)}
                className="w-full text-left px-3 py-2.5 rounded-lg border border-border hover:border-primary/40 hover:bg-primary/5 transition-colors"
              >
                <div className="flex items-center gap-2">
                  {tag.color && (
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: tag.color }}
                    />
                  )}
                  <span className="font-medium text-sm text-foreground">
                    {tag.name}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </ScrollArea>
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

function sanitizeReminderForm(initial: ReminderFormData, isAdding: boolean, currentUserId?: string): ReminderFormData {
  if (isAdding) {
    return {
      title: "",
      date: "",
      description: "",
      assigned_to: currentUserId ?? "",
    };
  }

  return {
    title: initial.title === "No upcoming reminder" ? "" : initial.title,
    date: initial.date === "N/A" ? "" : initial.date,
    description: initial.description === "N/A" ? "" : initial.description,
    assigned_to: initial.assigned_to ?? "",
  };
}

export function EditReminderDialog({ open, onOpenChange, initial, onSave, teamMembers = [], isAdding = false }: EditReminderDialogProps) {
  const currentUser = useAuthStore((state) => state.user);
  const [form, setForm] = useState<ReminderFormData>(() =>
    sanitizeReminderForm(initial, isAdding, currentUser?.id)
  );
  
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
            <Label>Reminder Date & Time <span className="text-destructive">*</span></Label>
            <DateTimePicker mode="datetime" value={form.date} onChange={(date) => setForm(p => ({ ...p, date }))} minDate={new Date()} required />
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


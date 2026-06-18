"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  User,
  Mail,
  Building2,
  Briefcase,
  FileText,
  DollarSign,
  Calendar,
  Tag,
  Plus,
  Trash2,
  Package,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { SearchableCountryCode } from "@/components/ui/searchable-country-code";
import { getPhonePlaceholder, getPhoneMaxLength } from "@/lib/validators/auth";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LEAD_STATUS } from "@/types/lead/lead.constants";
import type { LeadStatus } from "@/types/lead/lead.constants";
import { leadCreateFormSchema } from "@/types";
import type { LeadCreateFormValues } from "@/types";
import type { CountryCodeOption } from "@/components/ui/searchable-country-code";

// ─── Product row shape ────────────────────────────────────────────────────────

export interface ProductRowValue {
  product_id: string;
  quantity: number;
  unit_price: string; // kept as string for input binding
  discount: string;   // kept as string for input binding
  note: string;
}

interface PhoneConfig {
  countryCode: string;
  dialCode: string;
  placeholder: string;
  maxLength: number;
}

// ─── Props ────────────────────────────────────────────────────────────────────

export interface LeadFormDialogPresenterProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;

  // Lead fields
  formTitle: string;
  formStatus: LeadStatus | "";
  formScore: string;
  formSource: string;
  formBudget: string;
  formCurrency: string;
  formExpectedClose: string;
  formNotes: string;

  // Meta fields
  formMetaIndustry: string;
  formMetaPriority: string;

  // Contact fields
  formFirstName: string;
  formLastName: string;
  formEmail: string;
  formPhone: string;
  formMobile: string;
  formCompany: string;
  formJobTitle: string;
  formContactSource: string;

  // Phone configuration
  phoneConfig: PhoneConfig;
  mobileConfig: PhoneConfig;
  countryCodeOptions: CountryCodeOption[];

  // Products
  formProducts: ProductRowValue[];
  productOptions?: { id: string; name: string; price: string; currency: string }[];

  // Lead handlers
  onFormTitleChange: (value: string) => void;
  onFormStatusChange: (value: LeadStatus | "") => void;
  onFormSourceChange: (value: string) => void;
  onFormBudgetChange: (value: string) => void;
  onFormCurrencyChange: (value: string) => void;
  onFormExpectedCloseChange: (value: string) => void;
  onFormNotesChange: (value: string) => void;

  // Meta handlers
  onFormMetaIndustryChange: (value: string) => void;
  onFormMetaPriorityChange: (value: string) => void;

  // Contact handlers
  onFormFirstNameChange: (value: string) => void;
  onFormLastNameChange: (value: string) => void;
  onFormEmailChange: (value: string) => void;
  onFormPhoneChange: (value: string) => void;
  onFormMobileChange: (value: string) => void;
  onFormCompanyChange: (value: string) => void;
  onFormJobTitleChange: (value: string) => void;
  onFormContactSourceChange: (value: string) => void;

  // Phone config handlers
  onPhoneConfigChange: (config: PhoneConfig) => void;
  onMobileConfigChange: (config: PhoneConfig) => void;

  // Product handlers
  onAddProduct: () => void;
  onRemoveProduct: (index: number) => void;
  onProductChange: (index: number, field: keyof ProductRowValue, value: string) => void;

  onSubmit: (values: LeadCreateFormValues) => void;
  isSubmitting?: boolean;
}

// ─── Presenter ────────────────────────────────────────────────────────────────

export function LeadFormDialogPresenter({
  isOpen,
  onOpenChange,
  formTitle,
  formStatus,
  formScore,
  formSource,
  formBudget,
  formCurrency,
  formExpectedClose,
  formNotes,
  formMetaIndustry,
  formMetaPriority,
  formFirstName,
  formLastName,
  formEmail,
  formPhone,
  formMobile,
  formCompany,
  formJobTitle,
  formContactSource,
  phoneConfig,
  mobileConfig,
  countryCodeOptions,
  formProducts,
  productOptions = [],
  onFormTitleChange,
  onFormStatusChange,
  onFormSourceChange,
  onFormBudgetChange,
  onFormCurrencyChange,
  onFormExpectedCloseChange,
  onFormNotesChange,
  onFormMetaIndustryChange,
  onFormMetaPriorityChange,
  onFormFirstNameChange,
  onFormLastNameChange,
  onFormEmailChange,
  onFormPhoneChange,
  onFormMobileChange,
  onFormCompanyChange,
  onFormJobTitleChange,
  onFormContactSourceChange,
  onPhoneConfigChange,
  onMobileConfigChange,
  onAddProduct,
  onRemoveProduct,
  onProductChange,
  onSubmit,
  isSubmitting = false,
}: LeadFormDialogPresenterProps) {
  const form = useForm<LeadCreateFormValues>({
    resolver: zodResolver(leadCreateFormSchema),
    mode: "onSubmit",
    values: {
      formTitle,
      formStatus,
      formScore,
      formSource,
      formBudget,
      formCurrency,
      formExpectedClose,
      formNotes,
      formMetaIndustry,
      formMetaPriority,
      formFirstName,
      formLastName,
      formEmail,
      formPhone,
      formMobile,
      formCompany,
      formJobTitle,
      formContactSource,
      formProducts,
    },
  });

  const errors = form.formState.errors;
  const syncStringField = (
    name:
      | "formTitle"
      | "formFirstName"
      | "formLastName"
      | "formEmail"
      | "formBudget",
    value: string,
  ) => {
    form.setValue(name, value, { shouldValidate: form.formState.isSubmitted });
  };

  const handleAddProductClick = () => {
    onAddProduct();
    form.clearErrors("formProducts");
  };

  const handleRemoveProductClick = (index: number) => {
    onRemoveProduct(index);
    form.clearErrors("formProducts");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white border border-gray-200 p-6 rounded-2xl sm:max-w-2xl w-full shadow-lg max-h-[90vh]">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-xl font-bold text-gray-900">
            New Lead
          </DialogTitle>
          <DialogDescription className="text-gray-500 text-sm">
            Create a new lead with contact information. Fields marked with * are required.
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[calc(90vh-200px)] overflow-y-auto scrollbar-hide">
          <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4 px-1">

            {/* ── Lead Title ─────────────────────────────────────────────── */}
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Lead Title *
              </Label>
              <Input
                required
                value={formTitle}
                onChange={(e) => {
                  onFormTitleChange(e.target.value);
                  syncStringField("formTitle", e.target.value);
                }}
                placeholder="e.g. Enterprise CRM Solution"
                className="h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
              />
              {errors.formTitle && (
                <p className="text-xs text-red-500">{errors.formTitle.message}</p>
              )}
            </div>

            {/* ── Contact Information ────────────────────────────────────── */}
            <div className="border-t pt-4 mt-2">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Contact Information</h3>

              {/* Name */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    First Name *
                  </Label>
                  <div className="relative">
                    <User className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      required
                      value={formFirstName}
                      onChange={(e) => {
                        onFormFirstNameChange(e.target.value);
                        syncStringField("formFirstName", e.target.value);
                      }}
                      placeholder="e.g. Rahul"
                      className="pl-9 h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
                    />
                  </div>
                  {errors.formFirstName && (
                    <p className="text-xs text-red-500">{errors.formFirstName.message}</p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Last Name *
                  </Label>
                  <Input
                    required
                    value={formLastName}
                    onChange={(e) => {
                      onFormLastNameChange(e.target.value);
                      syncStringField("formLastName", e.target.value);
                    }}
                    placeholder="e.g. Sharma"
                    className="h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
                  />
                  {errors.formLastName && (
                    <p className="text-xs text-red-500">{errors.formLastName.message}</p>
                  )}
                </div>
              </div>

              {/* Email */}
              <div className="flex flex-col gap-1.5 mb-4">
                <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Email Address
                </Label>
                <div className="relative">
                  <Mail className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    type="email"
                    value={formEmail}
                    onChange={(e) => {
                      onFormEmailChange(e.target.value);
                      syncStringField("formEmail", e.target.value);
                    }}
                  placeholder="e.g. rahul.sharma@example.com"
                  className="pl-9 h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
                />
              </div>
              {errors.formEmail && (
                <p className="text-xs text-red-500">{errors.formEmail.message}</p>
              )}
            </div>

              {/* Phone & Mobile */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Phone Number
                  </Label>
                  <div className="flex gap-2">
                    <div className="w-28 flex-shrink-0">
                      <SearchableCountryCode
                        options={countryCodeOptions}
                        value={phoneConfig.countryCode}
                        onValueChange={(id, code) => {
                          onPhoneConfigChange({
                            countryCode: id,
                            dialCode: code,
                            placeholder: getPhonePlaceholder(id),
                            maxLength: getPhoneMaxLength(id),
                          });
                          onFormPhoneChange("");
                        }}
                        className="[&>div]:!h-11"
                      />
                    </div>
                    <Input
                      type="tel"
                      inputMode="numeric"
                      value={formPhone}
                      onChange={(e) => onFormPhoneChange(e.target.value)}
                      placeholder={phoneConfig.placeholder}
                      maxLength={phoneConfig.maxLength}
                      className="h-11 border-[#e2e6f0] rounded-lg text-sm bg-white flex-1"
                      onKeyDown={(e) => {
                        const allowed = /[0-9]/.test(e.key) ||
                          ["Backspace", "Delete", "Tab", "ArrowLeft", "ArrowRight"].includes(e.key);
                        if (!allowed) e.preventDefault();
                      }}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Mobile Number
                  </Label>
                  <div className="flex gap-2">
                    <div className="w-28 flex-shrink-0">
                      <SearchableCountryCode
                        options={countryCodeOptions}
                        value={mobileConfig.countryCode}
                        onValueChange={(id, code) => {
                          onMobileConfigChange({
                            countryCode: id,
                            dialCode: code,
                            placeholder: getPhonePlaceholder(id),
                            maxLength: getPhoneMaxLength(id),
                          });
                          onFormMobileChange("");
                        }}
                        className="[&>div]:!h-11"
                      />
                    </div>
                    <Input
                      type="tel"
                      inputMode="numeric"
                      value={formMobile}
                      onChange={(e) => onFormMobileChange(e.target.value)}
                      placeholder={mobileConfig.placeholder}
                      maxLength={mobileConfig.maxLength}
                      className="h-11 border-[#e2e6f0] rounded-lg text-sm bg-white flex-1"
                      onKeyDown={(e) => {
                        const allowed = /[0-9]/.test(e.key) ||
                          ["Backspace", "Delete", "Tab", "ArrowLeft", "ArrowRight"].includes(e.key);
                        if (!allowed) e.preventDefault();
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Company & Job Title */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Company
                  </Label>
                  <div className="relative">
                    <Building2 className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      value={formCompany}
                      onChange={(e) => onFormCompanyChange(e.target.value)}
                      placeholder="e.g. ABC Corporation"
                      className="pl-9 h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Job Title
                  </Label>
                  <div className="relative">
                    <Briefcase className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      value={formJobTitle}
                      onChange={(e) => onFormJobTitleChange(e.target.value)}
                      placeholder="e.g. CEO"
                      className="pl-9 h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* Contact Source */}
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Contact Source
                </Label>
                <Input
                  value={formContactSource}
                  onChange={(e) => onFormContactSourceChange(e.target.value)}
                  placeholder="e.g. Website"
                  className="h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
                />
              </div>
            </div>

            {/* ── Lead Details ───────────────────────────────────────────── */}
            <div className="border-t pt-4 mt-2">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Lead Details</h3>

              {/* Status */}
              <div className="flex flex-col gap-1.5 mb-4">
                <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Status
                </Label>
                <Select
                  value={formStatus}
                  onValueChange={(v) => onFormStatusChange(v as LeadStatus | "")}
                >
                  <SelectTrigger className="h-9 py-0 border-[#e2e6f0] rounded-lg text-sm bg-white">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(LEAD_STATUS).map(([key, value]) => (
                      <SelectItem key={value} value={value}>
                        {key.charAt(0) + key.slice(1).toLowerCase()}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Source */}
              <div className="flex flex-col gap-1.5 mb-4">
                <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Lead Source
                </Label>
                <Input
                  value={formSource}
                  onChange={(e) => onFormSourceChange(e.target.value)}
                  placeholder="e.g. Facebook Ads, Website Form, Referral"
                  className="h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
                />
              </div>

              {/* Budget & Currency */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Budget
                  </Label>
                  <div className="relative">
                    <DollarSign className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      type="number"
                      min={0}
                      value={formBudget}
                      onChange={(e) => {
                        onFormBudgetChange(e.target.value);
                        syncStringField("formBudget", e.target.value);
                      }}
                      placeholder="e.g. 15000"
                      className="pl-9 !h-10 border-[#e2e6f0] rounded-lg text-sm bg-white"
                    />
                  </div>
                  {errors.formBudget && (
                    <p className="text-xs text-red-500">{errors.formBudget.message}</p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Currency
                  </Label>
                  <Select
                    value={formCurrency}
                    onValueChange={onFormCurrencyChange}
                  >
                    <SelectTrigger className="!h-10 py-0 border-[#e2e6f0] rounded-lg text-sm bg-white">
                      <SelectValue placeholder="Select currency" />
                    </SelectTrigger>
                    <SelectContent>
                      {["USD", "EUR", "GBP", "INR", "AED", "SGD", "AUD", "CAD"].map((c) => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Expected Close Date */}
              <div className="flex flex-col gap-1.5 mb-4">
                <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Expected Close Date
                </Label>
                <div className="relative">
                  <Calendar className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    type="date"
                    value={formExpectedClose}
                    onChange={(e) => onFormExpectedCloseChange(e.target.value)}
                    className="pl-9 h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
                  />
                </div>
              </div>

              {/* Notes */}
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Notes
                </Label>
                <div className="relative">
                  <FileText className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
                  <Textarea
                    value={formNotes}
                    onChange={(e) => onFormNotesChange(e.target.value)}
                    placeholder="e.g. Client interested in CRM + website package."
                    className="pl-9 min-h-[80px] border-[#e2e6f0] rounded-lg text-sm bg-white resize-none"
                    rows={3}
                  />
                </div>
              </div>
            </div>

            {/* ── Meta ──────────────────────────────────────────────────── */}
            <div className="border-t pt-4 mt-2">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Additional Info</h3>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Industry
                  </Label>
                  <div className="relative">
                    <Tag className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      value={formMetaIndustry}
                      onChange={(e) => onFormMetaIndustryChange(e.target.value)}
                      placeholder="e.g. IT, Healthcare, Finance"
                      className="pl-9 !h-10 border-[#e2e6f0] rounded-lg text-sm bg-white"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Priority
                  </Label>
                  <Select
                    value={formMetaPriority}
                    onValueChange={onFormMetaPriorityChange}
                  >
                    <SelectTrigger className="!h-10 py-0 border-[#e2e6f0] rounded-lg text-sm bg-white">
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* ── Products ──────────────────────────────────────────────── */}
            <div className="border-t pt-4 mt-2">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-gray-700">Products</h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddProductClick}
                  className="h-7 text-xs rounded-lg border-gray-200 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  Add Product
                </Button>
              </div>

              {formProducts.length === 0 && (
                <div className="flex items-center gap-2 text-gray-400 text-sm py-3 px-3 bg-gray-50 rounded-lg">
                  <Package className="h-4 w-4" />
                  <span>No products added yet.</span>
                </div>
              )}

              {formProducts.map((product, index) => (
                <div
                  key={index}
                  className="border border-[#e2e6f0] rounded-lg p-3 mb-3 bg-gray-50/50"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Product {index + 1}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveProductClick(index)}
                      className="h-6 w-6 p-0 text-red-400 hover:text-red-600 hover:bg-red-50 rounded cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>

                  {/* Product Selection */}
                  <div className="flex flex-col gap-1.5 mb-2">
                    <Label className="text-xs text-gray-500">Product *</Label>
                    <Select
                      value={product.product_id}
                      onValueChange={(value) => {
                        // Find the selected product to get its price
                        const selectedProduct = productOptions.find(p => p.id === value);
                        
                        // Update product_id
                        onProductChange(index, "product_id", value);
                        form.setValue(`formProducts.${index}.product_id`, value, {
                          shouldValidate: form.formState.isSubmitted,
                        });
                        
                        // Auto-fill unit_price with the product's default price
                        if (selectedProduct && !product.unit_price) {
                          onProductChange(index, "unit_price", selectedProduct.price);
                          form.setValue(`formProducts.${index}.unit_price`, selectedProduct.price, {
                            shouldValidate: form.formState.isSubmitted,
                          });
                        }
                      }}
                    >
                      <SelectTrigger className="h-8 py-0 border-[#e2e6f0] rounded-lg text-xs bg-white">
                        <SelectValue placeholder="Select a product" />
                      </SelectTrigger>
                      <SelectContent>
                        {productOptions.length === 0 ? (
                          <div className="px-2 py-3 text-xs text-gray-400 text-center">
                            No products available
                          </div>
                        ) : (
                          productOptions.map((prod) => (
                            <SelectItem key={prod.id} value={prod.id}>
                              <div className="flex items-center justify-between gap-2">
                                <span>{prod.name}</span>
                                <span className="text-gray-400 text-xs">
                                  {prod.currency} {prod.price}
                                </span>
                              </div>
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                    {errors.formProducts?.[index]?.product_id && (
                      <p className="text-xs text-red-500">
                        {errors.formProducts[index]?.product_id?.message}
                      </p>
                    )}
                  </div>

                  {/* Quantity, Unit Price, Discount */}
                  <div className="grid grid-cols-3 gap-2 mb-2">
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs text-gray-500">Qty *</Label>
                      <Input
                        type="number"
                        min={1}
                        required={formProducts.length > 0}
                        value={product.quantity}
                        onChange={(e) => {
                          onProductChange(index, "quantity", e.target.value);
                          form.setValue(`formProducts.${index}.quantity`, Number(e.target.value), {
                            shouldValidate: form.formState.isSubmitted,
                          });
                        }}
                        placeholder="1"
                        className="h-8 border-[#e2e6f0] rounded-lg text-xs bg-white"
                      />
                      {errors.formProducts?.[index]?.quantity && (
                        <p className="text-xs text-red-500">
                          {errors.formProducts[index]?.quantity?.message}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs text-gray-500">Unit Price (Override)</Label>
                      <Input
                        type="number"
                        min={0}
                        step="0.01"
                        value={product.unit_price}
                        onChange={(e) => {
                          onProductChange(index, "unit_price", e.target.value);
                          form.setValue(`formProducts.${index}.unit_price`, e.target.value, {
                            shouldValidate: form.formState.isSubmitted,
                          });
                        }}
                        placeholder="0.00"
                        className="h-8 border-[#e2e6f0] rounded-lg text-xs bg-white"
                      />
                      {errors.formProducts?.[index]?.unit_price && (
                        <p className="text-xs text-red-500">
                          {errors.formProducts[index]?.unit_price?.message}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs text-gray-500">Discount %</Label>
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        value={product.discount}
                        onChange={(e) => {
                          onProductChange(index, "discount", e.target.value);
                          form.setValue(`formProducts.${index}.discount`, e.target.value, {
                            shouldValidate: form.formState.isSubmitted,
                          });
                        }}
                        placeholder="0"
                        className="h-8 border-[#e2e6f0] rounded-lg text-xs bg-white"
                      />
                      {errors.formProducts?.[index]?.discount && (
                        <p className="text-xs text-red-500">
                          {errors.formProducts[index]?.discount?.message}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Note */}
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-xs text-gray-500">Note</Label>
                    <Input
                      value={product.note}
                      onChange={(e) => onProductChange(index, "note", e.target.value)}
                      placeholder="e.g. Custom pricing approved"
                      className="h-8 border-[#e2e6f0] rounded-lg text-xs bg-white"
                    />
                  </div>
                </div>
              ))}
            </div>

            <DialogFooter className="mt-4 gap-2 border-t pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
                className="rounded-lg h-9 border-gray-200 cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-black hover:bg-zinc-800 text-white rounded-lg h-9 shadow-sm cursor-pointer"
              >
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isSubmitting ? "Creating..." : "Create Lead"}
              </Button>
            </DialogFooter>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}

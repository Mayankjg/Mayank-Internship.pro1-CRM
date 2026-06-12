"use client";

import { format, isValid } from "date-fns";
import { Calendar as CalendarIcon, Loader2, Package, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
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
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { TeamMember } from "@/components/leads/presenters/lead-assign-dropdown.presenter";
import type { UIDeal, DealStage } from "@/types";

export interface DealProductRowValue {
  product_id: string;
  quantity: number;
  unit_price: string;
  discount: string;
  note: string;
}

interface DealFormDialogPresenterProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  deal: UIDeal | null;
  formTitle: string;
  formAmount: string;
  formCurrency: string;
  formProbability: string;
  formCloseDate: string;
  formContact: string;
  formAssignedTo: string;
  formNotes: string;
  formStage: DealStage;
  formLostReason: string;
  formProducts: DealProductRowValue[];
  stages: readonly DealStage[];
  contacts: { id: string; name: string }[];
  teamMembers: TeamMember[];
  productOptions?: { id: string; name: string; price: string; currency: string }[];
  onFormTitleChange: (value: string) => void;
  onFormAmountChange: (value: string) => void;
  onFormCurrencyChange: (value: string) => void;
  onFormProbabilityChange: (value: string) => void;
  onFormCloseDateChange: (value: string) => void;
  onFormContactChange: (value: string) => void;
  onFormAssignedToChange: (value: string) => void;
  onFormNotesChange: (value: string) => void;
  onFormStageChange: (value: DealStage) => void;
  onFormLostReasonChange: (value: string) => void;
  onAddProduct: () => void;
  onRemoveProduct: (index: number) => void;
  onProductChange: (index: number, field: keyof DealProductRowValue, value: string) => void;
  onSubmit: () => void;
  isSubmitting?: boolean;
}

const CURRENCIES = ["INR", "USD", "EUR", "GBP", "AED", "SGD", "AUD", "CAD"];

function formatStage(stage: string) {
  return stage.charAt(0).toUpperCase() + stage.slice(1);
}

function parseCloseDate(value: string) {
  if (!value) return undefined;

  const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00`)
    : new Date(value);

  return isValid(date) ? date : undefined;
}

export function DealFormDialogPresenter({
  isOpen,
  onOpenChange,
  deal,
  formTitle,
  formAmount,
  formCurrency,
  formProbability,
  formCloseDate,
  formContact,
  formAssignedTo,
  formNotes,
  formStage,
  formLostReason,
  formProducts,
  stages,
  contacts,
  teamMembers,
  productOptions = [],
  onFormTitleChange,
  onFormAmountChange,
  onFormCurrencyChange,
  onFormProbabilityChange,
  onFormCloseDateChange,
  onFormContactChange,
  onFormAssignedToChange,
  onFormNotesChange,
  onFormStageChange,
  onFormLostReasonChange,
  onAddProduct,
  onRemoveProduct,
  onProductChange,
  onSubmit,
  isSubmitting = false,
}: DealFormDialogPresenterProps) {
  const closeDate = parseCloseDate(formCloseDate);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  const handleCloseDateSelect = (date: Date | undefined) => {
    onFormCloseDateChange(date ? format(date, "yyyy-MM-dd") : "");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white border border-gray-200 p-6 rounded-2xl sm:max-w-2xl w-full shadow-lg max-h-[90vh]">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-xl font-bold text-gray-900">
            {deal ? "Edit Deal" : "New Deal"}
          </DialogTitle>
          <DialogDescription className="text-gray-500 text-sm">
            {deal
              ? "Update deal details and save changes."
              : "Create a new deal with pipeline, value, and ownership details."}
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[calc(90vh-200px)] overflow-y-auto scrollbar-hide">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 px-1">
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                Basic Information
              </h3>

              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Deal Title *
                </Label>
                <Input
                  required
                  value={formTitle}
                  onChange={(event) => onFormTitleChange(event.target.value)}
                  placeholder="e.g. Enterprise CRM Renewal"
                  className="h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
                  disabled={isSubmitting}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Contact
                  </Label>
                  <Select
                    value={formContact || "none"}
                    onValueChange={onFormContactChange}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger className="w-full border-[#e2e6f0] !h-9 rounded-lg text-sm bg-white">
                      <SelectValue placeholder="Select contact" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border border-[#e2e6f0] max-h-50">
                      <SelectItem value="none">No Contact</SelectItem>
                      {contacts.map((contact) => (
                        <SelectItem key={contact.id} value={contact.id}>
                          {contact.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Assign To
                  </Label>
                  <Select
                    value={formAssignedTo || "unassigned"}
                    onValueChange={onFormAssignedToChange}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger className="w-full border-[#e2e6f0] !h-9 rounded-lg text-sm bg-white">
                      <SelectValue placeholder="Unassigned" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border border-[#e2e6f0] max-h-50">
                      <SelectItem value="unassigned">Unassigned</SelectItem>
                      {teamMembers.map((member) => (
                        <SelectItem key={member.id} value={member.id}>
                          <div className="flex flex-col">
                            <span>{member.name}</span>
                            {member.role && (
                              <span className="text-xs text-muted-foreground capitalize">
                                {member.role}
                              </span>
                            )}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Stage
                  </Label>
                  <Select
                    value={formStage}
                    onValueChange={(value) => onFormStageChange(value as DealStage)}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger className="w-full border-[#e2e6f0] !h-9 rounded-lg text-sm bg-white">
                      <SelectValue placeholder="Select stage" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border border-[#e2e6f0]">
                      {stages.map((stage) => (
                        <SelectItem key={stage} value={stage}>
                          {formatStage(stage)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {!deal && (
              <div className="space-y-4 pt-4 border-t">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                    Products
                  </h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={onAddProduct}
                    disabled={isSubmitting}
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
                    className="border border-[#e2e6f0] rounded-lg p-3 bg-gray-50/50"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                        Product {index + 1}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onRemoveProduct(index)}
                        disabled={isSubmitting}
                        className="h-6 w-6 p-0 text-red-400 hover:text-red-600 hover:bg-red-50 rounded cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>

                    <div className="flex flex-col gap-1.5 mb-2">
                      <Label className="text-xs text-gray-500">Product *</Label>
                      <Select
                        value={product.product_id}
                        onValueChange={(value) => {
                          const selectedProduct = productOptions.find((option) => option.id === value);
                          onProductChange(index, "product_id", value);
                          if (selectedProduct && !product.unit_price) {
                            onProductChange(index, "unit_price", selectedProduct.price);
                          }
                        }}
                        disabled={isSubmitting}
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
                            productOptions.map((option) => (
                              <SelectItem key={option.id} value={option.id}>
                                <div className="flex items-center justify-between gap-2">
                                  <span>{option.name}</span>
                                  <span className="text-gray-400 text-xs">
                                    {option.currency} {option.price}
                                  </span>
                                </div>
                              </SelectItem>
                            ))
                          )}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mb-2">
                      <div className="flex flex-col gap-1.5">
                        <Label className="text-xs text-gray-500">Qty *</Label>
                        <Input
                          type="number"
                          min={1}
                          required={formProducts.length > 0}
                          value={product.quantity}
                          onChange={(event) => onProductChange(index, "quantity", event.target.value)}
                          placeholder="1"
                          className="h-8 border-[#e2e6f0] rounded-lg text-xs bg-white"
                          disabled={isSubmitting}
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <Label className="text-xs text-gray-500">Unit Price</Label>
                        <Input
                          type="number"
                          min={0}
                          step="0.01"
                          value={product.unit_price}
                          onChange={(event) => onProductChange(index, "unit_price", event.target.value)}
                          placeholder="0.00"
                          className="h-8 border-[#e2e6f0] rounded-lg text-xs bg-white"
                          disabled={isSubmitting}
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <Label className="text-xs text-gray-500">Discount %</Label>
                        <Input
                          type="number"
                          min={0}
                          max={100}
                          value={product.discount}
                          onChange={(event) => onProductChange(index, "discount", event.target.value)}
                          placeholder="0"
                          className="h-8 border-[#e2e6f0] rounded-lg text-xs bg-white"
                          disabled={isSubmitting}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs text-gray-500">Product Note</Label>
                      <Input
                        value={product.note}
                        onChange={(event) => onProductChange(index, "note", event.target.value)}
                        placeholder="Optional product note"
                        className="h-8 border-[#e2e6f0] rounded-lg text-xs bg-white"
                        disabled={isSubmitting}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-4 pt-4 border-t">
              <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                Deal Value
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Amount *
                  </Label>
                  <Input
                    required
                    type="number"
                    min="1"
                    step="0.01"
                    value={formAmount}
                    onChange={(event) => onFormAmountChange(event.target.value)}
                    placeholder="70000"
                    className="h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
                    disabled={isSubmitting}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Currency
                  </Label>
                  <Select
                    value={formCurrency}
                    onValueChange={onFormCurrencyChange}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger className="w-full border-[#e2e6f0] !h-9 rounded-lg text-sm bg-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-white border border-[#e2e6f0]">
                      {CURRENCIES.map((currency) => (
                        <SelectItem key={currency} value={currency}>
                          {currency}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Probability
                  </Label>
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    value={formProbability}
                    onChange={(event) => onFormProbabilityChange(event.target.value)}
                    placeholder="50"
                    className="h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Close Date
                </Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      type="button"
                      disabled={isSubmitting}
                      className={cn(
                        "h-9 border-[#e2e6f0] rounded-lg bg-white text-left font-normal text-sm w-full flex items-center justify-between px-3 text-slate-700 hover:bg-slate-50 cursor-pointer shadow-none",
                        !closeDate && "text-slate-400"
                      )}
                    >
                      <span>{closeDate ? format(closeDate, "PPP") : "Pick a date"}</span>
                      <CalendarIcon size={14} className="text-slate-400" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 bg-white border border-[#e2e6f0]" align="start">
                    <Calendar
                      mode="single"
                      selected={closeDate}
                      onSelect={handleCloseDateSelect}
                      autoFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t">
              <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                Notes
              </h3>

              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Notes
                </Label>
                <Textarea
                  value={formNotes}
                  onChange={(event) => onFormNotesChange(event.target.value)}
                  placeholder="Add context, next steps, or negotiation notes..."
                  className="border-[#e2e6f0] rounded-lg text-sm bg-white min-h-24 resize-none"
                  disabled={isSubmitting}
                />
              </div>

              {formStage === "lost" && (
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Lost Reason
                  </Label>
                  <Textarea
                    value={formLostReason}
                    onChange={(event) => onFormLostReasonChange(event.target.value)}
                    placeholder="Why was this deal lost?"
                    className="border-[#e2e6f0] rounded-lg text-sm bg-white min-h-20 resize-none"
                    disabled={isSubmitting}
                  />
                </div>
              )}
            </div>

            <DialogFooter className="mt-4 gap-2 border-t pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
                className="border-[#e2e6f0]"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="accent"
                disabled={isSubmitting}
              >
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isSubmitting
                  ? deal ? "Updating..." : "Creating..."
                  : deal ? "Save Changes" : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import { User, Mail, Phone, Building2, Briefcase, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

export interface LeadFormDialogPresenterProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  // Lead fields
  formTitle: string;
  formSource: string;
  formNotes: string;
  // Contact fields
  formFirstName: string;
  formLastName: string;
  formEmail: string;
  formPhone: string;
  formMobile: string;
  formCompany: string;
  formJobTitle: string;
  // Handlers
  onFormTitleChange: (value: string) => void;
  onFormSourceChange: (value: string) => void;
  onFormNotesChange: (value: string) => void;
  onFormFirstNameChange: (value: string) => void;
  onFormLastNameChange: (value: string) => void;
  onFormEmailChange: (value: string) => void;
  onFormPhoneChange: (value: string) => void;
  onFormMobileChange: (value: string) => void;
  onFormCompanyChange: (value: string) => void;
  onFormJobTitleChange: (value: string) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  isSubmitting?: boolean;
}

export function LeadFormDialogPresenter({
  isOpen,
  onOpenChange,
  formTitle,
  formSource,
  formNotes,
  formFirstName,
  formLastName,
  formEmail,
  formPhone,
  formMobile,
  formCompany,
  formJobTitle,
  onFormTitleChange,
  onFormSourceChange,
  onFormNotesChange,
  onFormFirstNameChange,
  onFormLastNameChange,
  onFormEmailChange,
  onFormPhoneChange,
  onFormMobileChange,
  onFormCompanyChange,
  onFormJobTitleChange,
  onSubmit,
  isSubmitting = false,
}: LeadFormDialogPresenterProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white border border-gray-200 p-6 rounded-2xl sm:max-w-2xl w-full shadow-lg max-h-[90vh]">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-xl font-bold text-gray-900">
            New Lead
          </DialogTitle>
          <DialogDescription className="text-gray-500 text-sm">
            Create a new lead with contact information. All fields marked with * are required.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[calc(90vh-200px)] pr-4">
          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            {/* Lead Title */}
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Lead Title *
              </Label>
              <Input
                required
                value={formTitle}
                onChange={(e) => onFormTitleChange(e.target.value)}
                placeholder="e.g. Enterprise CRM Solution"
                className="h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
              />
            </div>

            {/* Contact Information Section */}
            <div className="border-t pt-4 mt-2">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Contact Information</h3>
              
              {/* Name Fields */}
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
                      onChange={(e) => onFormFirstNameChange(e.target.value)}
                      placeholder="e.g. Rahul"
                      className="pl-9 h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Last Name *
                  </Label>
                  <Input
                    required
                    value={formLastName}
                    onChange={(e) => onFormLastNameChange(e.target.value)}
                    placeholder="e.g. Sharma"
                    className="h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
                  />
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
                    onChange={(e) => onFormEmailChange(e.target.value)}
                    placeholder="e.g. rahul.sharma@example.com"
                    className="pl-9 h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
                  />
                </div>
              </div>

              {/* Phone & Mobile */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Phone Number
                  </Label>
                  <div className="relative">
                    <Phone className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      value={formPhone}
                      onChange={(e) => onFormPhoneChange(e.target.value)}
                      placeholder="e.g. +91-261-2233445"
                      className="pl-9 h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Mobile Number
                  </Label>
                  <div className="relative">
                    <Phone className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      value={formMobile}
                      onChange={(e) => onFormMobileChange(e.target.value)}
                      placeholder="e.g. +91-9876543210"
                      className="pl-9 h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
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
                      placeholder="e.g. TechNova Solutions"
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
                      placeholder="e.g. Sales Manager"
                      className="pl-9 h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Lead Details Section */}
            <div className="border-t pt-4 mt-2">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Lead Details</h3>
              
              {/* Source */}
              <div className="flex flex-col gap-1.5 mb-4">
                <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Source
                </Label>
                <Input
                  value={formSource}
                  onChange={(e) => onFormSourceChange(e.target.value)}
                  placeholder="e.g. Website Form, Referral, Cold Call"
                  className="h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
                />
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
                    placeholder="e.g. Interested in CRM automation and lead management."
                    className="pl-9 min-h-[80px] border-[#e2e6f0] rounded-lg text-sm bg-white resize-none"
                    rows={3}
                  />
                </div>
              </div>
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
                {isSubmitting ? "Creating..." : "Create Lead"}
              </Button>
            </DialogFooter>
          </form>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

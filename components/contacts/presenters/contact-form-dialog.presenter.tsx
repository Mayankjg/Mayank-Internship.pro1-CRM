"use client";

import { User, Mail, Building2, Briefcase, Globe, Link, MapPin, FileText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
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
import type { UIContact } from "@/types/contact";
import type { CountryCodeOption } from "@/components/ui/searchable-country-code";

interface PhoneConfig {
  countryCode: string;
  dialCode: string;
  placeholder: string;
  maxLength: number;
}

export interface ContactFormDialogPresenterProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  contact: UIContact | null;
  formFirstName: string;
  formLastName: string;
  formEmail: string;
  formPhone: string;
  formMobile: string;
  formCompany: string;
  formJobTitle: string;
  formWebsite: string;
  formSource: string;
  formLinkedinUrl: string;
  formAddress: string;
  formNotes: string;
  formActive: boolean;
  phoneConfig: PhoneConfig;
  mobileConfig: PhoneConfig;
  countryCodeOptions: CountryCodeOption[];
  onFormFirstNameChange: (value: string) => void;
  onFormLastNameChange: (value: string) => void;
  onFormEmailChange: (value: string) => void;
  onFormPhoneChange: (value: string) => void;
  onFormMobileChange: (value: string) => void;
  onFormCompanyChange: (value: string) => void;
  onFormJobTitleChange: (value: string) => void;
  onFormWebsiteChange: (value: string) => void;
  onFormSourceChange: (value: string) => void;
  onFormLinkedinUrlChange: (value: string) => void;
  onFormAddressChange: (value: string) => void;
  onFormNotesChange: (value: string) => void;
  onFormActiveChange: (value: boolean) => void;
  onPhoneConfigChange: (config: PhoneConfig) => void;
  onMobileConfigChange: (config: PhoneConfig) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  isSubmitting?: boolean;
}

export function ContactFormDialogPresenter({
  isOpen,
  onOpenChange,
  contact,
  formFirstName,
  formLastName,
  formEmail,
  formPhone,
  formMobile,
  formCompany,
  formJobTitle,
  formWebsite,
  formSource,
  formLinkedinUrl,
  formAddress,
  formNotes,
  formActive,
  phoneConfig,
  mobileConfig,
  countryCodeOptions,
  onFormFirstNameChange,
  onFormLastNameChange,
  onFormEmailChange,
  onFormPhoneChange,
  onFormMobileChange,
  onFormCompanyChange,
  onFormJobTitleChange,
  onFormWebsiteChange,
  onFormSourceChange,
  onFormLinkedinUrlChange,
  onFormAddressChange,
  onFormNotesChange,
  onFormActiveChange,
  onPhoneConfigChange,
  onMobileConfigChange,
  onSubmit,
  isSubmitting = false,
}: ContactFormDialogPresenterProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white border border-gray-200 p-6 rounded-2xl sm:max-w-2xl w-full shadow-lg max-h-[90vh]">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-xl font-bold text-gray-900">
            {contact ? "Edit Contact" : "New Contact"}
          </DialogTitle>
          <DialogDescription className="text-gray-500 text-sm">
            {contact
              ? "Modify the contact information below. Click save to store updates."
              : "Fill out the contact details to add a new contact to your directory."}
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[calc(90vh-200px)] overflow-y-auto scrollbar-hide">
          <form onSubmit={onSubmit} className="flex flex-col gap-4 px-1">
            {/* Name Fields */}
            <div className="grid grid-cols-2 gap-4">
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
                  className="h-9 px-3 border-[#e2e6f0] rounded-lg text-sm bg-white"
                />
              </div>
            </div>

            {/* Email */}
            <div className="flex flex-col gap-1.5">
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
            <div className="grid grid-cols-2 gap-4">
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
            <div className="grid grid-cols-2 gap-4">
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

            {/* Website & LinkedIn */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Website
                </Label>
                <div className="relative">
                  <Globe className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    type="url"
                    value={formWebsite}
                    onChange={(e) => onFormWebsiteChange(e.target.value)}
                    placeholder="e.g. https://technova.example.com"
                    className="pl-9 h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  LinkedIn URL
                </Label>
                <div className="relative">
                  <Link className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    type="url"
                    value={formLinkedinUrl}
                    onChange={(e) => onFormLinkedinUrlChange(e.target.value)}
                    placeholder="e.g. https://linkedin.com/in/rahulsharma"
                    className="pl-9 h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
                  />
                </div>
              </div>
            </div>

            {/* Source */}
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Source
              </Label>
              <Input
                value={formSource}
                onChange={(e) => onFormSourceChange(e.target.value)}
                placeholder="e.g. Website Form, Referral, Cold Call"
                className="h-9 px-3 border-[#e2e6f0] rounded-lg text-sm bg-white"
              />
            </div>

            {/* Address */}
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Address
              </Label>
              <div className="relative">
                <MapPin className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
                <Textarea
                  value={formAddress}
                  onChange={(e) => onFormAddressChange(e.target.value)}
                  placeholder="e.g. 304, Business Hub, Ring Road, Surat, Gujarat, India"
                  className="pl-9 min-h-[60px] border-[#e2e6f0] rounded-lg text-sm bg-white resize-none"
                  rows={2}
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
                  placeholder="e.g. Interested in CRM automation and lead management."
                  className="pl-9 min-h-[80px] border-[#e2e6f0] rounded-lg text-sm bg-white resize-none"
                  rows={3}
                />
              </div>
            </div>

            {/* Active Status */}
            <div className="flex items-center gap-3 pt-2">
              <Switch
                id="form-active"
                checked={formActive}
                onCheckedChange={onFormActiveChange}
                className="cursor-pointer"
              />
              <Label htmlFor="form-active" className="text-sm font-semibold text-gray-600 cursor-pointer">
                Active Contact
              </Label>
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
                {isSubmitting ? (contact ? "Updating..." : "Creating...") : "Save Contact"}
              </Button>
            </DialogFooter>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}

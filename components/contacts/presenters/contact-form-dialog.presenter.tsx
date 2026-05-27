"use client";

import { User, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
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
import type { Contact } from "@/types/contact";

export interface ContactFormDialogPresenterProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  contact: Contact | null;
  formName: string;
  formCountryCode: string;
  formPhone: string;
  formEmail: string;
  formActive: boolean;
  onFormNameChange: (value: string) => void;
  onFormCountryCodeChange: (value: string) => void;
  onFormPhoneChange: (value: string) => void;
  onFormEmailChange: (value: string) => void;
  onFormActiveChange: (value: boolean) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function ContactFormDialogPresenter({
  isOpen,
  onOpenChange,
  contact,
  formName,
  formCountryCode,
  formPhone,
  formEmail,
  formActive,
  onFormNameChange,
  onFormCountryCodeChange,
  onFormPhoneChange,
  onFormEmailChange,
  onFormActiveChange,
  onSubmit,
}: ContactFormDialogPresenterProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white border border-[#e2e6f0] p-6 rounded-2xl sm:max-w-lg w-full shadow-lg">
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

        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          {/* Name Field */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Full Name
            </label>
            <div className="relative">
              <User className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                required
                value={formName}
                onChange={(e) => onFormNameChange(e.target.value)}
                placeholder="e.g. Ali Imran"
                className="pl-9 h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
              />
            </div>
          </div>

          {/* Email Field */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                required
                type="email"
                value={formEmail}
                onChange={(e) => onFormEmailChange(e.target.value)}
                placeholder="e.g. ali@example.com"
                className="pl-9 h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
              />
            </div>
          </div>

          {/* Phone Country Code & Number */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Phone Number
            </label>
            <div className="flex gap-2">
              <Select value={formCountryCode} onValueChange={onFormCountryCodeChange}>
                <SelectTrigger className="w-[100px] border-[#e2e6f0] !h-9 rounded-lg text-sm bg-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-white border border-[#e2e6f0] min-w-[100px]">
                  <SelectItem value="US">US +1</SelectItem>
                  <SelectItem value="IN">IN +91</SelectItem>
                  <SelectItem value="ES">ES +34</SelectItem>
                  <SelectItem value="PK">PK +92</SelectItem>
                  <SelectItem value="PH">PH +63</SelectItem>
                  <SelectItem value="SA">SA +96</SelectItem>
                  <SelectItem value="MY">MY +60</SelectItem>
                  <SelectItem value="MX">MX +52</SelectItem>
                  <SelectItem value="CA">CA +1</SelectItem>
                  <SelectItem value="UK">UK +44</SelectItem>
                </SelectContent>
              </Select>
              <Input
                required
                value={formPhone}
                onChange={(e) => onFormPhoneChange(e.target.value)}
                placeholder="e.g. +34638663074"
                className="flex-1 h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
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
            <label htmlFor="form-active" className="text-sm font-semibold text-gray-600 cursor-pointer">
              Active Directory Member
            </label>
          </div>

          {/* Form Footer */}
          <DialogFooter className="mt-4 gap-2 border-t pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="rounded-lg h-9 border-[#e2e6f0]"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-black hover:bg-zinc-800 text-white rounded-lg h-9 shadow-sm"
            >
              Save Contact
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

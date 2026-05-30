"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  email: string;
  setEmail: (value: string) => void;
  phone: string;
  setPhone: (value: string) => void;
  role: string;
  setRole: (value: string) => void;
  department: string;
  setDepartment: (value: string) => void;
  manager: string;
  setManager: (value: string) => void;
  jobTitle: string;
  setJobTitle: (value: string) => void;
  members: any[];
  onSubmit: (data: { firstName: string; lastName: string }) => void;
}

export function InviteMemberModalPresenter({
  isOpen,
  onClose,
  email,
  setEmail,
  phone,
  setPhone,
  role,
  setRole,
  department,
  setDepartment,
  manager,
  setManager,
  jobTitle,
  setJobTitle,
  members,
  onSubmit,
}: Props) {
  const [fullName, setFullName] = useState("");

  useEffect(() => {
    if (!isOpen) {
      setFullName("");
    }
  }, [isOpen]);

  const handleSubmit = () => {
    const parts = fullName.trim().split(" ");
    const firstName = parts[0] || "";
    const lastName = parts.slice(1).join(" ");

    onSubmit({ firstName, lastName });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-white border border-gray-200 p-6 rounded-2xl sm:max-w-2xl w-full shadow-lg">

        <DialogHeader className="mb-4">
          <DialogTitle className="text-xl font-bold text-gray-900">
            Invite Team Member
          </DialogTitle>

          <DialogDescription className="text-gray-500 text-sm">
            Send an invitation email to join your organization.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          {/* Full Name */}
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Full Name
            </Label>

            <Input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="John Doe"
              className="border-gray-200 h-9 rounded-lg text-sm"
            />
          </div>

          {/* Email */}
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Email Address
            </Label>

            <Input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="john@company.com"
              type="email"
              className="border-gray-200 h-9 rounded-lg text-sm"
            />
          </div>

          {/* Phone */}
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Phone
            </Label>

            <Input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 9876543210"
              className="border-gray-200 h-9 rounded-lg text-sm"
            />
          </div>

          {/* Role */}
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Role
            </Label>

            <Select value={role} onValueChange={setRole}>
              <SelectTrigger className="h-9 w-full rounded-lg border-gray-200">
                <SelectValue />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="Admin">Admin</SelectItem>
                <SelectItem value="Manager">Manager</SelectItem>
                <SelectItem value="Sales">Sales</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Department */}
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Department
            </Label>

            <Input
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="Sales"
              className="border-gray-200 h-9 rounded-lg text-sm"
            />
          </div>

          {/* Job Title */}
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Job Title
            </Label>

            <Input
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="Sales Executive"
              className="border-gray-200 h-9 rounded-lg text-sm"
            />
          </div>

        </div>

        {/* Manager */}
        <div className="flex flex-col gap-1.5 mt-4">
          <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
            Report To Manager
          </Label>

          <Select value={manager} onValueChange={setManager}>
            <SelectTrigger className="h-9 w-[300px] rounded-lg border-gray-200">
              <SelectValue />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="No manager">No manager</SelectItem>

              {members.map((m) => (
                <SelectItem
                  key={m.id}
                  value={`${m.firstName} ${m.lastName}`}
                >
                  {m.firstName} {m.lastName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <DialogFooter className="mt-6 gap-2 border-t pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="rounded-lg h-9 border-gray-200 cursor-pointer"
          >
            Cancel
          </Button>

          <Button
            type="button"
            onClick={handleSubmit}
            className="bg-black hover:bg-zinc-800 text-white rounded-lg h-9 shadow-sm cursor-pointer"
          >
            Send Invitation
          </Button>
        </DialogFooter>

      </DialogContent>
    </Dialog>
  );
}
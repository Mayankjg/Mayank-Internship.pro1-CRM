"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
  member: any;
  members: any[];
  department: string;
  setDepartment: (value: string) => void;
  jobTitle: string;
  setJobTitle: (value: string) => void;
  manager: string;
  setManager: (value: string) => void;
  phone: string;
  setPhone: (value: string) => void;
  onSave: () => void;
}

export function EditMemberModalPresenter({
  isOpen,
  onClose,
  member,
  members,
  department,
  setDepartment,
  jobTitle,
  setJobTitle,
  manager,
  setManager,
  phone,
  setPhone,
  onSave,
}: Props) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-white border border-gray-200 p-6 rounded-2xl sm:max-w-md w-full shadow-lg">

        {/* Header */}
        <DialogHeader className="mb-4">
          <DialogTitle className="text-xl font-bold text-gray-900">
            Edit Member
          </DialogTitle>

          <DialogDescription className="text-gray-500 text-sm">
            Update member details and save changes.
          </DialogDescription>
        </DialogHeader>

        {/* Form */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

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
            <SelectTrigger className="h-9 w-full rounded-lg border-gray-200">
              <SelectValue />
            </SelectTrigger>

            <SelectContent
              side="bottom"
              align="start"
              position="popper"
              className="rounded-xl"
            >
              <SelectItem value="No manager">
                No manager
              </SelectItem>

              {members
                .filter((m) => m.id !== member?.id)
                .map((m) => (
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

        {/* Phone */}
        <div className="flex flex-col gap-1.5 mt-4">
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

        {/* Footer */}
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
            onClick={onSave}
            className="bg-black hover:bg-zinc-800 text-white rounded-lg h-9 shadow-sm cursor-pointer"
          >
            Save Changes
          </Button>
        </DialogFooter>

      </DialogContent>
    </Dialog>
  );
}
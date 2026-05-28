"use client";

import { Phone, Pencil, Trash2 } from "lucide-react";
import { TableCell, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import type { UIContact } from "@/types/contact";

export interface ContactRowPresenterProps {
  contact: UIContact;
  isSelected: boolean;
  onSelect: (id: string, checked: boolean) => void;
  onEdit: (contact: UIContact) => void;
  onDelete: (contact: UIContact) => void;
  onCall: (contact: UIContact) => void;
}

export function ContactRowPresenter({
  contact,
  isSelected,
  onSelect,
  onEdit,
  onDelete,
  onCall,
}: ContactRowPresenterProps) {
  return (
    <TableRow className="cursor-pointer">
      <TableCell onClick={(e) => e.stopPropagation()} className="text-center">
        <Checkbox
          checked={isSelected}
          onCheckedChange={(checked) => onSelect(contact.id, !!checked)}
          aria-label={`Select ${contact.full_name}`}
        />
      </TableCell>
      <TableCell className="font-medium">
        <button
          onClick={() => onEdit(contact)}
          className="text-blue-600 font-semibold hover:underline text-left cursor-pointer transition-all duration-150"
        >
          {contact.full_name}
        </button>
      </TableCell>
      <TableCell className="text-muted-foreground font-medium">
        {contact.phone || contact.mobile || "-"}
      </TableCell>
      <TableCell className="text-muted-foreground">{contact.email || "-"}</TableCell>
      <TableCell className="text-muted-foreground">{contact.company || "-"}</TableCell>
      <TableCell className="text-muted-foreground">{contact.job_title || "-"}</TableCell>
      <TableCell>
        <Badge variant={contact.is_active ? "success" : "secondary"}>
          {contact.is_active ? "Active" : "Inactive"}
        </Badge>
      </TableCell>
      <TableCell onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => onCall(contact)}
            title={`Call ${contact.full_name}`}
            className="action-btn text-blue-600"
          >
            <Phone className="h-4 w-4" />
          </button>
          <button
            onClick={() => onEdit(contact)}
            title={`Edit ${contact.full_name}`}
            className="action-btn text-label"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            onClick={() => onDelete(contact)}
            title={`Delete ${contact.full_name}`}
            className="action-btn text-red-500 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </TableCell>
    </TableRow>
  );
}

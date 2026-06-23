"use client";

import { Phone, Pencil, Trash2 } from "lucide-react";
import { TableCell, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import type { UIContact } from "@/types/contact";

export interface ContactRowPresenterProps {
  contact: UIContact;
  isSelected: boolean;
  showSelection?: boolean;
  onSelect: (id: string, checked: boolean) => void;
  onEdit?: (contact: UIContact) => void;
  onDelete?: (contact: UIContact) => void;
  onCall: (contact: UIContact) => void;
}

export function ContactRowPresenter({
  contact,
  isSelected,
  showSelection = true,
  onSelect,
  onEdit,
  onDelete,
  onCall,
}: ContactRowPresenterProps) {
  const showActions = Boolean(onCall || onEdit || onDelete);

  return (
    <TableRow className="cursor-pointer">
      {showSelection && (
        <TableCell onClick={(e) => e.stopPropagation()} className="text-center">
          <Checkbox
            checked={isSelected}
            onCheckedChange={(checked) => onSelect(contact.id, !!checked)}
            aria-label={`Select ${contact.full_name}`}
          />
        </TableCell>
      )}
      <TableCell className="text-center">
        <span>{contact.full_name}</span>
      </TableCell>
      <TableCell className="text-center">{contact.phone || contact.mobile || "-"}</TableCell>
      <TableCell className="text-center">{contact.email || "-"}</TableCell>
      <TableCell className="text-center">{contact.company || "-"}</TableCell>
      <TableCell className="text-center">{contact.job_title || "-"}</TableCell>
      <TableCell className="text-center">
        <Badge variant={contact.is_active ? "active" : "inactive"}>
          {contact.is_active ? "Active" : "Inactive"}
        </Badge>
      </TableCell>
      {showActions && (
        <TableCell onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-center gap-2">
            <button
              onClick={() => onCall(contact)}
              title={`Call ${contact.full_name}`}
              className="action-btn text-blue-600"
            >
              <Phone className="h-4 w-4" />
            </button>
            {onEdit && (
              <button
                onClick={() => onEdit(contact)}
                title={`Edit ${contact.full_name}`}
                className="action-btn text-label"
              >
                <Pencil className="h-4 w-4" />
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => onDelete(contact)}
                title={`Delete ${contact.full_name}`}
                className="action-btn text-red-500 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </TableCell>
      )}
    </TableRow>
  );
}

"use client";

import { Phone, Pencil, Trash2 } from "lucide-react";
import { TableCell, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import type { Contact } from "@/types/contact";

export interface ContactRowPresenterProps {
  contact: Contact;
  isSelected: boolean;
  onSelect: (id: string, checked: boolean) => void;
  onEdit: (contact: Contact) => void;
  onDelete: (contact: Contact) => void;
  onCall: (contact: Contact) => void;
}

const stageVariantMap: Record<Contact["stage"], "lead" | "customer" | "prospect" | "deal"> = {
  Lead: "lead",
  Customer: "customer",
  Prospect: "prospect",
  Deal: "deal",
};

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
          aria-label={`Select ${contact.name}`}
        />
      </TableCell>
      <TableCell className="font-medium">
        <button
          onClick={() => onEdit(contact)}
          className="text-blue-600 font-semibold hover:underline text-left cursor-pointer transition-all duration-150"
        >
          {contact.name}
        </button>
      </TableCell>
      <TableCell className="text-muted-foreground font-medium">
        <span className="text-muted-foreground/70 font-semibold text-xs mr-2">{contact.countryCode}</span>
        {contact.phone}
      </TableCell>
      <TableCell className="text-muted-foreground">{contact.email}</TableCell>
      <TableCell>
        <Badge variant={stageVariantMap[contact.stage]}>
          {contact.stage}
        </Badge>
      </TableCell>
      <TableCell className="text-center font-medium">{contact.leads}</TableCell>
      <TableCell className="text-center font-medium">{contact.deals}</TableCell>
      <TableCell onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => onCall(contact)}
            title={`Call ${contact.name}`}
            className="action-btn text-blue-600"
          >
            <Phone className="h-4 w-4" />
          </button>
          <button
            onClick={() => onEdit(contact)}
            title={`Edit ${contact.name}`}
            className="action-btn text-label"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            onClick={() => onDelete(contact)}
            title={`Delete ${contact.name}`}
            className="action-btn text-red-500 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </TableCell>
    </TableRow>
  );
}

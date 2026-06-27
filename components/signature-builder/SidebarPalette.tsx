"use client";

import React from "react";
import { useDraggable } from "@dnd-kit/core";
import { 
  Type, Image as ImageIcon, Link as LinkIcon, Minus, Columns, AlignJustify,
  MapPin, User, Phone, Users, ImageIcon as BannerIcon, Frame, RotateCcw,
  Scale, Smartphone, Mail, Globe, AtSign, Cloud, Home, Printer,
  Rows2, Rows3, Rows4, Columns2, Columns3, Columns4, Grid2x2,
  PanelLeft, PanelTop, PanelRight, PanelBottom, LayoutGrid, Table
} from "lucide-react";
import { BlockType } from "./types";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface PaletteItemProps {
  type: BlockType;
  label: string;
  icon: React.ReactNode;
}

export const PALETTE_GROUPS = [
  {
    id: "brand-kits",
    title: "Brand Kits",
    items: [],
  },
  {
    id: "text-fields",
    title: "Text & Fields",
    items: [
      { type: "text", label: "Text", icon: <Type size={20} className="text-blue-500" /> },
      { type: "address_fields", label: "Address {Fields}", icon: <MapPin size={20} className="text-emerald-500" /> },
      { type: "personal_fields", label: "Personal {Fields}", icon: <User size={20} className="text-orange-500" /> },
      { type: "contact_fields", label: "Contact {Fields}", icon: <Phone size={20} className="text-purple-500" /> },
      { type: "all_fields", label: "All {Fields}", icon: <Users size={20} className="text-indigo-500" /> },
    ] as PaletteItemProps[]
  },
  {
    id: "images-icons",
    title: "Images & Icons",
    items: [
      { type: "image", label: "Image/Logo", icon: <ImageIcon size={20} className="text-rose-500" /> },
      { type: "banner", label: "Banner", icon: <BannerIcon size={20} className="text-pink-500" /> },
      { type: "user_photo", label: "User Photo", icon: <Frame size={20} className="text-cyan-500" /> },
      { type: "rotating_banner", label: "Rotating Banner", icon: <RotateCcw size={20} className="text-teal-500" /> },
      { type: "social", label: "Social Links", icon: <LinkIcon size={20} className="text-blue-600" /> },
      { type: "glyph_telephone", label: "Telephone", icon: <Phone size={16} /> },
      { type: "glyph_fax", label: "Fax", icon: <Printer size={16} /> },
      { type: "glyph_mobile", label: "Mobile", icon: <Smartphone size={16} /> },
      { type: "glyph_envelope", label: "Envelope", icon: <Mail size={16} /> },
      { type: "glyph_envelope_outline", label: "Env Outline", icon: <Mail size={16} className="opacity-70" /> },
      { type: "glyph_globe", label: "Globe", icon: <Globe size={16} /> },
      { type: "glyph_at", label: "@", icon: <AtSign size={16} /> },
      { type: "glyph_cloud", label: "Cloud", icon: <Cloud size={16} /> },
      { type: "glyph_home", label: "Home", icon: <Home size={16} /> },
      { type: "glyph_mapmarker", label: "Marker", icon: <MapPin size={16} /> },
      { type: "glyph_user", label: "User", icon: <User size={16} /> },
      { type: "glyph_users", label: "Users", icon: <Users size={16} /> },
    ] as PaletteItemProps[]
  },
  {
    id: "legal-compliance",
    title: "Legal & Compliance",
    items: [
      { type: "disclaimer", label: "Disclaimer", icon: <Scale size={20} className="text-amber-600" /> },
    ] as PaletteItemProps[]
  },
  {
    id: "tables",
    title: "Tables",
    items: [
      { type: "table_1x2", label: "2 Rows", icon: <Rows2 size={20} className="text-blue-500" /> },
      { type: "table_1x3", label: "3 Rows", icon: <Rows3 size={20} className="text-blue-500" /> },
      { type: "table_1x4", label: "4 Rows", icon: <Rows4 size={20} className="text-blue-500" /> },
      { type: "table_2x1", label: "2 Columns", icon: <Columns2 size={20} className="text-blue-500" /> },
      { type: "table_3x1", label: "3 Columns", icon: <Columns3 size={20} className="text-blue-500" /> },
      { type: "table_4x1", label: "4 Columns", icon: <Columns4 size={20} className="text-blue-500" /> },
      { type: "table_2x2", label: "2x2 Grid", icon: <Grid2x2 size={20} className="text-blue-500" /> },
      { type: "table_t_left", label: "1/2 Split", icon: <PanelLeft size={20} className="text-blue-500" /> },
      { type: "table_t_top", label: "1-2 Split", icon: <PanelTop size={20} className="text-blue-500" /> },
      { type: "table_t_right", label: "2/1 Split", icon: <PanelRight size={20} className="text-blue-500" /> },
      { type: "table_t_bottom", label: "2-1 Split", icon: <PanelBottom size={20} className="text-blue-500" /> },
      { type: "table_h", label: "1-2-1 Split", icon: <LayoutGrid size={20} className="text-blue-500" /> },
      { type: "table_custom", label: "Custom...", icon: <Table size={20} className="text-blue-500" /> },
    ] as PaletteItemProps[]
  }
];

function DraggableItem({ type, label, icon }: PaletteItemProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette-${type}`,
    data: { type },
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={`flex flex-col items-center justify-center gap-2 rounded-md border bg-white p-3 text-slate-700 shadow-sm transition-all hover:border-blue-500 hover:text-blue-600 hover:shadow-md ${
        isDragging ? "opacity-50 z-50" : "cursor-grab active:cursor-grabbing"
      }`}
    >
      {icon}
      <span className="text-[11px] font-medium text-center leading-tight">{label}</span>
    </div>
  );
}

export function SidebarPalette() {
  return (
    <div className="w-72 border-r bg-slate-50 flex flex-col h-full overflow-y-auto custom-scrollbar">
      <div className="p-4 border-b bg-white">
        <h2 className="text-lg font-bold text-slate-800">Signature Tools</h2>
        <p className="text-xs text-slate-500">Drag and drop into the canvas</p>
      </div>
      
      <Accordion 
        type="multiple" 
        defaultValue={["text-fields", "images-icons", "layout-groups"]}
        className="w-full"
      >
        {PALETTE_GROUPS.map((group) => (
          <AccordionItem value={group.id} key={group.id} className="border-b-0 border-t">
            <AccordionTrigger className="px-4 py-3 hover:bg-slate-100 text-[13px] font-semibold uppercase tracking-wider text-slate-600 data-[state=open]:bg-slate-100">
              {group.title}
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 pt-2 bg-slate-50">
              {group.items.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  {group.items.map((item) => (
                    <DraggableItem key={item.type} {...item} />
                  ))}
                </div>
              ) : (
                <div className="text-xs text-slate-400 italic py-2">
                  No items available.
                </div>
              )}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}

"use client";

import React, { useState, useRef, useEffect } from "react";
import { useSignatureBuilderStore } from "./store";
import { SignatureBlock, SIGNATURE_TOKENS } from "./types";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ChevronDown } from "lucide-react";

// ─── Constants ────────────────────────────────────────────────────────────────

const FONTS = [
  { value: "", label: "inherit" },
  { value: "Arial, sans-serif", label: "Arial" },
  { value: "Calibri, sans-serif", label: "Calibri" },
  { value: "'Century Gothic', sans-serif", label: "Century Gothic" },
  { value: "'Courier New', monospace", label: "Courier New" },
  { value: "Georgia, serif", label: "Georgia" },
  { value: "Impact, sans-serif", label: "Impact" },
  { value: "Tahoma, sans-serif", label: "Tahoma" },
  { value: "'Times New Roman', serif", label: "Times New Roman" },
  { value: "'Trebuchet MS', sans-serif", label: "Trebuchet MS" },
  { value: "Verdana, sans-serif", label: "Verdana" },
];

const BORDER_STYLES = ["none", "solid", "dashed", "dotted", "double"];

// ─── Tiny reusable pieces ─────────────────────────────────────────────────────

function FL({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] font-medium text-slate-600 mb-1">{children}</p>;
}

function BorderRow({
  label, style, width, color, onStyleChange, onWidthChange, onColorChange, disabled,
}: {
  label: string; style: string; width: number; color: string;
  onStyleChange: (v: string) => void; onWidthChange: (v: number) => void; onColorChange: (v: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className={disabled ? "opacity-50 pointer-events-none" : ""}>
      <FL>{label}</FL>
      <div className="flex items-center gap-1">
        <select className="rounded border border-slate-300 bg-white py-1 px-1 text-xs flex-1 min-w-0" value={style} onChange={(e) => onStyleChange(e.target.value)}>
          {BORDER_STYLES.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
        <input type="number" min={0} className="rounded border border-slate-300 bg-white py-1 px-1 text-xs w-10 text-center" value={width} onChange={(e) => onWidthChange(Number(e.target.value))} />
        <span className="text-[10px] text-slate-400 shrink-0">px</span>
        <input type="text" className="rounded border border-slate-300 bg-white py-1 px-1 text-xs w-20 font-mono" value={color} onChange={(e) => onColorChange(e.target.value)} />
        <input type="color" className="h-6 w-6 cursor-pointer rounded border border-slate-300 p-px shrink-0" value={color.match(/^#[0-9a-fA-F]{6}$/) ? color : "#000000"} onChange={(e) => onColorChange(e.target.value)} />
      </div>
    </div>
  );
}

function PaddingRow({ label, value, onChange, disabled }: { label: string; value: number; onChange: (v: number) => void; disabled?: boolean }) {
  return (
    <div className={disabled ? "opacity-50 pointer-events-none" : ""}>
      <FL>{label}</FL>
      <div className="flex items-center gap-1">
        <input type="number" min={0} className="flex-1 rounded border border-slate-300 bg-white py-1.5 px-2 text-sm" value={value} onChange={(e) => onChange(Number(e.target.value))} />
        <span className="shrink-0 rounded border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-500">px</span>
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function TableCellPropertiesPanel({
  block,
  tableBlock,
}: {
  block: SignatureBlock;        // the table_cell block
  tableBlock?: SignatureBlock;  // parent TABLE block (for Delete Table)
}) {
  const { updateBlockStyle, removeBlock } = useSignatureBuilderStore();
  const s = block.style;

  const [visMode, setVisMode] = useState<"always" | "conditional">(
    s.visibilityMode === "conditional" ? "conditional" : "always"
  );
  const [borderAllSame, setBorderAllSame] = useState(s.borderAllSame !== false);
  const [paddingAllSame, setPaddingAllSame] = useState(s.paddingAllSame !== false);

  const up = (patch: Partial<typeof s>) => updateBlockStyle(block.id, patch);

  const applyAllBorder = (patch: { style?: string; width?: number; color?: string }) => {
    const merged = {
      borderStyle: patch.style ?? s.borderStyle ?? "none",
      borderWidth: patch.width ?? s.borderWidth ?? 0,
      borderColor: patch.color ?? s.borderColor ?? "#000000",
      borderLeftStyle: patch.style ?? s.borderLeftStyle ?? "none",
      borderLeftWidth: patch.width ?? s.borderLeftWidth ?? 0,
      borderLeftColor: patch.color ?? s.borderLeftColor ?? "#000000",
      borderRightStyle: patch.style ?? s.borderRightStyle ?? "none",
      borderRightWidth: patch.width ?? s.borderRightWidth ?? 0,
      borderRightColor: patch.color ?? s.borderRightColor ?? "#000000",
      borderTopStyle: patch.style ?? s.borderTopStyle ?? "none",
      borderTopWidth: patch.width ?? s.borderTopWidth ?? 0,
      borderTopColor: patch.color ?? s.borderTopColor ?? "#000000",
      borderBottomStyle: patch.style ?? s.borderBottomStyle ?? "none",
      borderBottomWidth: patch.width ?? s.borderBottomWidth ?? 0,
      borderBottomColor: patch.color ?? s.borderBottomColor ?? "#000000",
    };
    up(merged);
  };

  const applyAllPadding = (v: number) =>
    up({ paddingTop: v, paddingBottom: v, paddingLeft: v, paddingRight: v, paddingAll: v });

  return (
    <div className="w-80 border-l bg-slate-50 flex flex-col h-full overflow-hidden relative">

      {/* Header */}
      <div className="border-b bg-white px-4 py-3 shrink-0">
        <h3 className="font-semibold text-slate-800 text-sm">Table Cell</h3>
        <p className="text-xs text-slate-400 mt-0.5">Width: {s.width || "auto"}</p>
      </div>

      <div className="flex-1 overflow-y-auto pb-28">
        <Accordion type="multiple" defaultValue={["text"]} className="w-full">

          {/* ═══ TEXT ═══════════════════════════════════════════════════════ */}
          <AccordionItem value="text" className="border-b-0 border-t">
            <AccordionTrigger className="px-4 py-3 hover:bg-slate-100 text-[13px] font-semibold text-slate-700 data-[state=open]:bg-slate-100">
              Text
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 pt-2 bg-slate-50 space-y-3">

              <div>
                <FL>Font Family:</FL>
                <div className="flex gap-1">
                  <select className="flex-1 rounded-md border border-slate-300 bg-white p-2 text-sm" value={s.fontFamily || ""} onChange={(e) => up({ fontFamily: e.target.value || undefined })}>
                    {FONTS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
                  </select>
                  <button className="rounded-full border border-slate-900 bg-white px-3 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-100 transition shrink-0">Manage</button>
                </div>
              </div>

              <div>
                <FL>Font Size:</FL>
                <div className="flex items-center gap-1">
                  <input type="number" placeholder="inherit" className="flex-1 rounded-md border border-slate-300 bg-white p-2 text-sm" value={s.fontSize ?? ""} onChange={(e) => up({ fontSize: e.target.value ? Number(e.target.value) : undefined })} />
                  <span className="rounded border border-slate-300 bg-white px-2 py-2 text-xs text-slate-500">pt</span>
                </div>
              </div>

              <div>
                <FL>Text Color:</FL>
                <div className="flex items-center gap-2">
                  <input type="text" placeholder="inherit" className="flex-1 rounded-md border border-slate-300 bg-white p-2 text-sm" value={s.color || ""} onChange={(e) => up({ color: e.target.value || undefined })} />
                  {s.color ? (
                    <input type="color" className="h-8 w-8 cursor-pointer rounded border border-slate-300 bg-white p-0.5" value={s.color.match(/^#[0-9a-fA-F]{6}$/) ? s.color : "#000000"} onChange={(e) => up({ color: e.target.value })} />
                  ) : (
                    <button
                      title="Click to set a color (currently inheriting from root)"
                      onClick={() => up({ color: "#000000" })}
                      className="h-8 w-8 rounded border border-dashed border-slate-400 bg-white hover:bg-slate-50 flex items-center justify-center"
                    >
                      <span className="text-[9px] text-slate-400 leading-none">+</span>
                    </button>
                  )}
                </div>
              </div>

              <div>
                <FL>Line Height:</FL>
                <div className="flex items-center gap-1">
                  <input type="number" placeholder="inherit" className="flex-1 rounded-md border border-slate-300 bg-white p-2 text-sm" value={s.lineHeight ?? ""} onChange={(e) => up({ lineHeight: e.target.value ? Number(e.target.value) : undefined })} />
                  <span className="rounded border border-slate-300 bg-white px-2 py-2 text-xs text-slate-500">pt</span>
                </div>
              </div>

            </AccordionContent>
          </AccordionItem>

          {/* ═══ BACKGROUND ══════════════════════════════════════════════════ */}
          <AccordionItem value="background" className="border-b-0 border-t">
            <AccordionTrigger className="px-4 py-3 hover:bg-slate-100 text-[13px] font-semibold text-slate-700 data-[state=open]:bg-slate-100">
              Background
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 pt-2 bg-slate-50 space-y-2">
              {/* Simple inline color picker — matches Exclaimer's Table Cell background */}
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="transparent"
                  className="flex-1 rounded-md border border-slate-300 bg-white p-2 text-sm font-mono"
                  value={s.backgroundColor || "transparent"}
                  onChange={(e) => up({ backgroundColor: e.target.value })}
                />
                <input
                  type="color"
                  className="h-8 w-8 cursor-pointer rounded border border-slate-300 bg-white p-0.5"
                  value={s.backgroundColor?.match(/^#[0-9a-fA-F]{6}$/) ? s.backgroundColor : "#ffffff"}
                  onChange={(e) => up({ backgroundColor: e.target.value })}
                />
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* ═══ VISIBILITY ══════════════════════════════════════════════════ */}
          <AccordionItem value="visibility" className="border-b-0 border-t">
            <AccordionTrigger className="px-4 py-3 hover:bg-slate-100 text-[13px] font-semibold text-slate-700 data-[state=open]:bg-slate-100">
              Visibility
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 pt-2 bg-slate-50 space-y-3">

              {/* Only 2 options for Table Cell (no auto-hiding) */}
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" checked={visMode === "always"} onChange={() => { setVisMode("always"); up({ visibilityMode: "always" }); }} className="accent-indigo-600" />
                <span className="text-sm text-slate-700">Always visible</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" checked={visMode === "conditional"} onChange={() => { setVisMode("conditional"); up({ visibilityMode: "conditional" }); }} className="accent-indigo-600" />
                <span className="text-sm text-slate-700">Visible when</span>
              </label>

              {/* Condition fields — always visible (dimmed when not selected) */}
              <div className={`space-y-2 ${visMode !== "conditional" ? "opacity-40 pointer-events-none" : ""}`}>
                <select className="w-full rounded-md border border-slate-300 bg-white p-2 text-sm" value={s.visibilityConditionField || ""} onChange={(e) => up({ visibilityConditionField: e.target.value })}>
                  <option value="">{"{Recipient}"}</option>
                  {SIGNATURE_TOKENS.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
                <select className="w-full rounded-md border border-slate-300 bg-white p-2 text-sm" value={s.visibilityConditionOperator || "is not empty"} onChange={(e) => up({ visibilityConditionOperator: e.target.value })}>
                  <option value="is not empty">is not empty</option>
                  <option value="is empty">is empty</option>
                  <option value="equals">equals</option>
                  <option value="not equals">not equals</option>
                  <option value="contains">contains</option>
                </select>
                <input type="text" placeholder="value to compare" className="w-full rounded-md border border-slate-300 bg-slate-100 p-2 text-sm italic text-slate-400" value={s.visibilityConditionValue || ""} onChange={(e) => up({ visibilityConditionValue: e.target.value })} />
                <p className="text-[10px] text-slate-400 italic">value to compare</p>
              </div>

            </AccordionContent>
          </AccordionItem>

          {/* ═══ ALIGNMENT ═══════════════════════════════════════════════════ */}
          <AccordionItem value="alignment" className="border-b-0 border-t">
            <AccordionTrigger className="px-4 py-3 hover:bg-slate-100 text-[13px] font-semibold text-slate-700 data-[state=open]:bg-slate-100">
              Alignment
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 pt-2 bg-slate-50 space-y-3">

              {/* Text alignment */}
              <div>
                <FL>Text:</FL>
                <div className="flex rounded-full border border-slate-300 bg-white overflow-hidden">
                  {(["left", "center", "right", "justify", ""] as const).map((a, i) => {
                    const labels = ["Left", "Center", "Right", "Justify", "Inherit"];
                    const isActive = s.textAlign === a || (a === "" && !s.textAlign);
                    return (
                      <button key={i}
                        onClick={() => up({ textAlign: (a || undefined) as any })}
                        className={`flex-1 py-1.5 text-[11px] font-medium transition ${i > 0 ? "border-l border-slate-300" : ""} ${isActive ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-50"}`}
                      >
                        {labels[i]}
                      </button>
                    );
                  })}
                </div>
              </div>

            </AccordionContent>
          </AccordionItem>

          {/* ═══ BORDER ══════════════════════════════════════════════════════ */}
          <AccordionItem value="border" className="border-b-0 border-t">
            <AccordionTrigger className="px-4 py-3 hover:bg-slate-100 text-[13px] font-semibold text-slate-700 data-[state=open]:bg-slate-100">
              Border
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 pt-2 bg-slate-50 space-y-3">

              <BorderRow label="All"
                style={s.borderStyle || "none"} width={s.borderWidth ?? 0} color={s.borderColor || "#000000"}
                onStyleChange={(v) => borderAllSame ? applyAllBorder({ style: v }) : up({ borderStyle: v })}
                onWidthChange={(v) => borderAllSame ? applyAllBorder({ width: v }) : up({ borderWidth: v })}
                onColorChange={(v) => borderAllSame ? applyAllBorder({ color: v }) : up({ borderColor: v })}
              />

              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input type="checkbox" checked={borderAllSame} onChange={(e) => { setBorderAllSame(e.target.checked); up({ borderAllSame: e.target.checked }); }} className="h-3.5 w-3.5 rounded accent-indigo-600" />
                <span className="text-xs text-slate-600">All the same</span>
              </label>

              <div className={`space-y-3 ${borderAllSame ? "opacity-50 pointer-events-none" : ""}`}>
                <BorderRow label="Left"   style={borderAllSame ? (s.borderStyle || "none") : (s.borderLeftStyle   || "none")} width={borderAllSame ? (s.borderWidth ?? 0) : (s.borderLeftWidth   ?? 0)} color={borderAllSame ? (s.borderColor || "#000000") : (s.borderLeftColor   || "#000000")} onStyleChange={(v) => up({ borderLeftStyle: v })}   onWidthChange={(v) => up({ borderLeftWidth: v })}   onColorChange={(v) => up({ borderLeftColor: v })} />
                <BorderRow label="Right"  style={borderAllSame ? (s.borderStyle || "none") : (s.borderRightStyle  || "none")} width={borderAllSame ? (s.borderWidth ?? 0) : (s.borderRightWidth  ?? 0)} color={borderAllSame ? (s.borderColor || "#000000") : (s.borderRightColor  || "#000000")} onStyleChange={(v) => up({ borderRightStyle: v })}  onWidthChange={(v) => up({ borderRightWidth: v })}  onColorChange={(v) => up({ borderRightColor: v })} />
                <BorderRow label="Top"    style={borderAllSame ? (s.borderStyle || "none") : (s.borderTopStyle    || "none")} width={borderAllSame ? (s.borderWidth ?? 0) : (s.borderTopWidth    ?? 0)} color={borderAllSame ? (s.borderColor || "#000000") : (s.borderTopColor    || "#000000")} onStyleChange={(v) => up({ borderTopStyle: v })}    onWidthChange={(v) => up({ borderTopWidth: v })}    onColorChange={(v) => up({ borderTopColor: v })} />
                <BorderRow label="Bottom" style={borderAllSame ? (s.borderStyle || "none") : (s.borderBottomStyle || "none")} width={borderAllSame ? (s.borderWidth ?? 0) : (s.borderBottomWidth ?? 0)} color={borderAllSame ? (s.borderColor || "#000000") : (s.borderBottomColor || "#000000")} onStyleChange={(v) => up({ borderBottomStyle: v })} onWidthChange={(v) => up({ borderBottomWidth: v })} onColorChange={(v) => up({ borderBottomColor: v })} />
              </div>

            </AccordionContent>
          </AccordionItem>

          {/* ═══ PADDING ═════════════════════════════════════════════════════ */}
          <AccordionItem value="padding" className="border-b-0 border-t">
            <AccordionTrigger className="px-4 py-3 hover:bg-slate-100 text-[13px] font-semibold text-slate-700 data-[state=open]:bg-slate-100">
              Padding
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 pt-2 bg-slate-50 space-y-3">

              <div>
                <FL>All</FL>
                <div className="flex items-center gap-1">
                  <input type="number" min={0} className="flex-1 rounded border border-slate-300 bg-white py-1.5 px-2 text-sm" value={s.paddingAll ?? 0} onChange={(e) => { if (paddingAllSame) applyAllPadding(Number(e.target.value)); else up({ paddingAll: Number(e.target.value) }); }} />
                  <span className="shrink-0 rounded border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-500">px</span>
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input type="checkbox" checked={paddingAllSame} onChange={(e) => { setPaddingAllSame(e.target.checked); up({ paddingAllSame: e.target.checked }); }} className="h-3.5 w-3.5 rounded accent-indigo-600" />
                <span className="text-xs text-slate-600">All the same</span>
              </label>

              <div className={`space-y-3 ${paddingAllSame ? "opacity-50 pointer-events-none" : ""}`}>
                <PaddingRow label="Left"   value={s.paddingLeft   ?? 0} onChange={(v) => up({ paddingLeft: v })} />
                <PaddingRow label="Right"  value={s.paddingRight  ?? 0} onChange={(v) => up({ paddingRight: v })} />
                <PaddingRow label="Top"    value={s.paddingTop    ?? 0} onChange={(v) => up({ paddingTop: v })} />
                <PaddingRow label="Bottom" value={s.paddingBottom ?? 0} onChange={(v) => up({ paddingBottom: v })} />
              </div>

            </AccordionContent>
          </AccordionItem>

          {/* ═══ CELL SPAN ═══════════════════════════════════════════════════ */}
          <AccordionItem value="cell-span" className="border-b-0 border-t">
            <AccordionTrigger className="px-4 py-3 hover:bg-slate-100 text-[13px] font-semibold text-slate-700 data-[state=open]:bg-slate-100">
              Cell Span
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 pt-2 bg-slate-50 space-y-3">
              {/* Row span FIRST, then Column span — matches Exclaimer order */}
              <div>
                <FL>Row span:</FL>
                <input type="number" min={1} max={20} className="w-full rounded border border-slate-300 bg-white py-1.5 px-2 text-sm" defaultValue={1} />
              </div>
              <div>
                <FL>Column span:</FL>
                <input type="number" min={1} max={20} className="w-full rounded border border-slate-300 bg-white py-1.5 px-2 text-sm" defaultValue={1} />
              </div>
            </AccordionContent>
          </AccordionItem>

        </Accordion>
      </div>

      {/* ── Bottom action buttons (match Exclaimer exactly) ────────────────── */}
      <RowsColsMenu tableBlock={tableBlock} />

    </div>
  );
}

// ─── ROWS & COLUMNS dropdown menu ────────────────────────────────────────────

function RowsColsMenu({ tableBlock }: { tableBlock?: SignatureBlock }) {
  const { removeBlock } = useSignatureBuilderStore();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const menuItems = [
    { label: "Delete Row",           action: () => {} },
    { label: "Delete Column",         action: () => {} },
    { label: "Insert Row Above",      action: () => {} },
    { label: "Insert Row Below",      action: () => {} },
    { label: "Insert Column Left",    action: () => {} },
    { label: "Insert Column Right",   action: () => {} },
  ];

  return (
    <div className="absolute bottom-0 w-full bg-white border-t border-slate-200 z-10 p-3 space-y-2" ref={ref}>

      {/* ROWS & COLUMNS dropdown trigger */}
      <div className="relative">
        <button
          onClick={() => setOpen((v) => !v)}
          className={`w-full rounded-full border py-2 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-1.5 transition ${
            open
              ? "border-slate-900 bg-slate-900 text-white"
              : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          Rows &amp; Columns <ChevronDown size={13} className={`transition-transform ${open ? "rotate-180" : ""}`} />
        </button>

        {/* Dropdown menu — floats ABOVE the button */}
        {open && (
          <div className="absolute bottom-full left-0 right-0 mb-1 rounded-xl border border-slate-200 bg-white shadow-lg overflow-hidden z-20">
            {menuItems.map(({ label, action }) => (
              <button
                key={label}
                onClick={() => { action(); setOpen(false); }}
                className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition border-b border-slate-100 last:border-0"
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Delete Table */}
      <button
        onClick={() => tableBlock ? removeBlock(tableBlock.id) : undefined}
        className="w-full rounded-full border border-slate-200 bg-slate-50 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 transition"
      >
        Delete Table
      </button>

    </div>
  );
}

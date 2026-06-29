"use client";

import React, { useState } from "react";
import { useSignatureBuilderStore } from "./store";
import { SignatureBlock, SIGNATURE_TOKENS } from "./types";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ChevronDown, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";

// ─── Constants ────────────────────────────────────────────────────────────────

const FONTS = [
  { value: "", label: "Inherit" },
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

// ─── Small helpers ────────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] font-semibold text-slate-500 mb-1">{children}</p>;
}

/** A single border row: [Style] [Width] px [Color hex] [Color swatch] */
function BorderRow({
  label,
  style,
  width,
  color,
  onStyleChange,
  onWidthChange,
  onColorChange,
  disabled,
}: {
  label: string;
  style: string;
  width: number;
  color: string;
  onStyleChange: (v: string) => void;
  onWidthChange: (v: number) => void;
  onColorChange: (v: string) => void;
  disabled?: boolean;
}) {
  return (
    <div>
      <SectionLabel>{label}</SectionLabel>
      <div className={`flex items-center gap-1 ${disabled ? "opacity-50 pointer-events-none" : ""}`}>
        <select
          className="rounded border border-slate-300 bg-white py-1 px-1 text-xs flex-1 min-w-0"
          value={style}
          onChange={(e) => onStyleChange(e.target.value)}
        >
          {BORDER_STYLES.map((s) => (
            <option key={s} value={s} className="capitalize">{s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>
        <input
          type="number"
          min={0}
          className="rounded border border-slate-300 bg-white py-1 px-1 text-xs w-10 text-center"
          value={width}
          onChange={(e) => onWidthChange(Number(e.target.value))}
        />
        <span className="text-[10px] text-slate-400 shrink-0">px</span>
        <input
          type="text"
          className="rounded border border-slate-300 bg-white py-1 px-1 text-xs w-20 font-mono"
          value={color}
          onChange={(e) => onColorChange(e.target.value)}
        />
        <input
          type="color"
          className="h-6 w-6 cursor-pointer rounded border border-slate-300 p-px shrink-0"
          value={color.match(/^#[0-9a-fA-F]{6}$/) ? color : "#000000"}
          onChange={(e) => onColorChange(e.target.value)}
        />
      </div>
    </div>
  );
}

/** A single padding row: [value] [px dropdown] */
function PaddingRow({
  label,
  value,
  onChange,
  disabled,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  disabled?: boolean;
}) {
  return (
    <div className={disabled ? "opacity-50 pointer-events-none" : ""}>
      <SectionLabel>{label}</SectionLabel>
      <div className="flex items-center gap-1">
        <input
          type="number"
          min={0}
          className="flex-1 rounded border border-slate-300 bg-white py-1.5 px-2 text-sm"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        <span className="shrink-0 rounded border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-500">px</span>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function TablePropertiesPanel({ block }: { block: SignatureBlock }) {
  const { updateBlockStyle, updateBlock, removeBlock } = useSignatureBuilderStore();
  const s = block.style;

  // ─ Background mode state
  const [bgMode, setBgMode] = useState<"none" | "color" | "image">(
    s.backgroundImageUrl ? "image"
    : (s.backgroundColor && s.backgroundColor !== "transparent") ? "color"
    : "none"
  );
  // ─ Visibility mode
  const [visMode, setVisMode] = useState<"always" | "auto" | "conditional">(
    s.visibilityMode === "auto_hiding" ? "auto"
    : s.visibilityMode === "conditional" ? "conditional"
    : "always"
  );

  // ─ Border "all same" state
  const [borderAllSame, setBorderAllSame] = useState(s.borderAllSame !== false);

  // ─ Padding "all same" state
  const [paddingAllSame, setPaddingAllSame] = useState(s.paddingAllSame !== false);

  // ─ Render mode
  const [renderMode, setRenderMode] = useState<"normal" | "bitmap">("normal");

  const up = (patch: Partial<typeof s>) => updateBlockStyle(block.id, patch);

  // ─ Table structure info
  const tableRows = block.children?.filter((c) => c.type === "table_row") || [];
  const rowCount = tableRows.length;
  const colCount = rowCount > 0 ? (tableRows[0].children?.length || 0) : 0;

  const generateId = () => Math.random().toString(36).substr(2, 9);
  
  const createTableCell = (): SignatureBlock => ({
    id: generateId(),
    type: "table_cell",
    style: { paddingAll: 5, paddingAllSame: true },
    children: [],
  });

  const createTableRowObj = (cols: number): SignatureBlock => ({
    id: generateId(),
    type: "table_row",
    style: {},
    children: Array.from({ length: cols }).map(() => createTableCell()),
  });

  const handleRowsChange = (newRows: number) => {
    if (newRows < 1 || newRows > 20) return;
    let newChildren = [...tableRows];
    if (newRows > rowCount) {
      for (let i = 0; i < newRows - rowCount; i++) {
        newChildren.push(createTableRowObj(colCount || 1));
      }
    } else if (newRows < rowCount) {
      newChildren = newChildren.slice(0, newRows);
    }
    updateBlock(block.id, { children: newChildren });
  };

  const handleColsChange = (newCols: number) => {
    if (newCols < 1 || newCols > 20) return;
    const newChildren = tableRows.map((row) => {
      let cells = [...(row.children || [])];
      if (newCols > cells.length) {
        for (let i = 0; i < newCols - cells.length; i++) {
          cells.push(createTableCell());
        }
      } else if (newCols < cells.length) {
        cells = cells.slice(0, newCols);
      }
      // When grid changes, clear explicit widths to avoid "100%, auto" layout breaking
      cells = cells.map((cell) => ({
        ...cell,
        style: { ...cell.style, width: undefined }
      }));
      return { ...row, children: cells };
    });
    updateBlock(block.id, { children: newChildren });
  };

  // Helper: apply border to all sides at once
  const applyAllBorder = (patch: { style?: string; width?: number; color?: string }) => {
    up({
      borderStyle: patch.style ?? s.borderStyle ?? "none",
      borderWidth: patch.width ?? s.borderWidth ?? 0,
      borderColor: patch.color ?? s.borderColor ?? "#000000",
      borderLeftStyle: patch.style ?? s.borderStyle ?? "none",
      borderLeftWidth: patch.width ?? s.borderWidth ?? 0,
      borderLeftColor: patch.color ?? s.borderColor ?? "#000000",
      borderRightStyle: patch.style ?? s.borderStyle ?? "none",
      borderRightWidth: patch.width ?? s.borderWidth ?? 0,
      borderRightColor: patch.color ?? s.borderColor ?? "#000000",
      borderTopStyle: patch.style ?? s.borderStyle ?? "none",
      borderTopWidth: patch.width ?? s.borderWidth ?? 0,
      borderTopColor: patch.color ?? s.borderColor ?? "#000000",
      borderBottomStyle: patch.style ?? s.borderStyle ?? "none",
      borderBottomWidth: patch.width ?? s.borderWidth ?? 0,
      borderBottomColor: patch.color ?? s.borderColor ?? "#000000",
    });
  };

  // Helper: apply padding to all sides at once
  const applyAllPadding = (v: number) => {
    up({ paddingTop: v, paddingBottom: v, paddingLeft: v, paddingRight: v, paddingAll: v });
  };

  return (
    <div className="w-80 border-l bg-slate-50 flex flex-col h-full overflow-hidden relative">

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="border-b bg-white px-4 py-3 shrink-0">
        <h3 className="font-semibold text-slate-800 text-sm">Table</h3>
        <p className="text-xs text-slate-400 mt-0.5">
          {rowCount} row{rowCount !== 1 ? "s" : ""} × {colCount} column{colCount !== 1 ? "s" : ""}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto pb-20">
        <Accordion type="multiple" defaultValue={["text"]} className="w-full">

          {/* ═══════════════════════════════════════════════════════ TEXT ═══ */}
          <AccordionItem value="text" className="border-b-0 border-t">
            <AccordionTrigger className="px-4 py-3 hover:bg-slate-100 text-[13px] font-semibold text-slate-700 data-[state=open]:bg-slate-100">
              Text
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 pt-2 bg-slate-50 space-y-3">

              {/* Font Family */}
              <div>
                <SectionLabel>Font Family:</SectionLabel>
                <div className="flex gap-1">
                  <select
                    className="flex-1 rounded-md border border-slate-300 bg-white p-2 text-sm"
                    value={s.fontFamily || ""}
                    onChange={(e) => up({ fontFamily: e.target.value || undefined })}
                  >
                    {FONTS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
                  </select>
                  <button className="rounded-full border border-slate-900 bg-white px-3 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-100 transition shrink-0">
                    Manage
                  </button>
                </div>
              </div>

              {/* Font Size */}
              <div>
                <SectionLabel>Font Size:</SectionLabel>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    placeholder="inherit"
                    className="flex-1 rounded-md border border-slate-300 bg-white p-2 text-sm"
                    value={s.fontSize ?? ""}
                    onChange={(e) => up({ fontSize: e.target.value ? Number(e.target.value) : undefined })}
                  />
                  <span className="rounded border border-slate-300 bg-white px-2 py-2 text-xs text-slate-500">pt</span>
                </div>
              </div>

              {/* Text Color */}
              <div>
                <SectionLabel>Text Color:</SectionLabel>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="inherit"
                    className="flex-1 rounded-md border border-slate-300 bg-white p-2 text-sm font-mono"
                    value={s.color || ""}
                    onChange={(e) => up({ color: e.target.value || undefined })}
                  />
                  {/* Show empty box when inherit, filled swatch when color is set — matches Exclaimer */}
                  {s.color ? (
                    <input
                      type="color"
                      className="h-8 w-8 cursor-pointer rounded border border-slate-300 bg-white p-0.5"
                      value={s.color.match(/^#[0-9a-fA-F]{6}$/) ? s.color : "#000000"}
                      onChange={(e) => up({ color: e.target.value })}
                    />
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

              {/* Line Height */}
              <div>
                <SectionLabel>Line Height:</SectionLabel>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    placeholder="inherit"
                    className="flex-1 rounded-md border border-slate-300 bg-white p-2 text-sm"
                    value={s.lineHeight ?? ""}
                    onChange={(e) => up({ lineHeight: e.target.value ? Number(e.target.value) : undefined })}
                  />
                  <span className="rounded border border-slate-300 bg-white px-2 py-2 text-xs text-slate-500">pt</span>
                </div>
              </div>

            </AccordionContent>
          </AccordionItem>

          {/* ════════════════════════════════════════════════ BACKGROUND ═══ */}
          <AccordionItem value="background" className="border-b-0 border-t">
            <AccordionTrigger className="px-4 py-3 hover:bg-slate-100 text-[13px] font-semibold text-slate-700 data-[state=open]:bg-slate-100">
              Background
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 pt-2 bg-slate-50 space-y-3">

              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" checked={bgMode === "none"} onChange={() => { setBgMode("none"); up({ backgroundColor: "transparent", backgroundImageUrl: "" }); }} className="accent-indigo-600" />
                <span className="text-sm text-slate-700">None</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" checked={bgMode === "color"} onChange={() => setBgMode("color")} className="accent-indigo-600" />
                <span className="text-sm text-slate-700">Color:</span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="transparent"
                  className={`flex-1 rounded-md border border-slate-300 bg-white p-2 text-sm font-mono transition ${bgMode !== "color" ? "opacity-40" : ""}`}
                  disabled={bgMode !== "color"}
                  value={bgMode === "color" ? (s.backgroundColor || "") : "transparent"}
                  onChange={(e) => up({ backgroundColor: e.target.value })}
                />
                <input
                  type="color"
                  className={`h-8 w-8 cursor-pointer rounded border border-slate-300 bg-white p-0.5 transition ${bgMode !== "color" ? "opacity-40" : ""}`}
                  disabled={bgMode !== "color"}
                  value={s.backgroundColor?.match(/^#[0-9a-fA-F]{6}$/) ? s.backgroundColor : "#ffffff"}
                  onChange={(e) => { setBgMode("color"); up({ backgroundColor: e.target.value }); }}
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" checked={bgMode === "image"} onChange={() => setBgMode("image")} className="accent-indigo-600" />
                <span className="text-sm text-slate-700">Image:</span>
              </label>
              {bgMode === "image" && (
                <div className="space-y-2">
                  <p className="text-xs text-slate-500">Add an image directly from your computer (PNG recommended for best quality). This will be saved only in this signature, not in your Brand Kit.</p>
                  <p className="text-xs text-slate-500">Upload image files as PNG for best image quality.</p>
                  <input type="file" accept="image/png,image/jpeg,image/gif" className="hidden" id={`bg-upload-${block.id}`}
                    onChange={(e) => {
                      const file = e.target.files?.[0]; if (!file) return;
                      if (file.size > 300 * 1024) { toast.error("Max size is 300KB"); return; }
                      const reader = new FileReader();
                      reader.onloadend = () => up({ backgroundImageUrl: reader.result as string, backgroundColor: "image" });
                      reader.readAsDataURL(file);
                    }}
                  />
                  <label htmlFor={`bg-upload-${block.id}`} className="flex cursor-pointer items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700 w-fit">
                    <Upload size={12} /> Upload Image
                  </label>
                  <p className="text-[10px] text-slate-400">Maximum Size: 2048×2048px | 300KB</p>
                </div>
              )}

            </AccordionContent>
          </AccordionItem>

          {/* ══════════════════════════════════════════════════ VISIBILITY ═══ */}
          <AccordionItem value="visibility" className="border-b-0 border-t">
            <AccordionTrigger className="px-4 py-3 hover:bg-slate-100 text-[13px] font-semibold text-slate-700 data-[state=open]:bg-slate-100">
              Visibility
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 pt-2 bg-slate-50 space-y-3">

              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" checked={visMode === "always"} onChange={() => { setVisMode("always"); up({ visibilityMode: "always" }); }} className="accent-indigo-600" />
                <span className="text-sm text-slate-700">Always visible</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" checked={visMode === "auto"} onChange={() => { setVisMode("auto"); up({ visibilityMode: "auto_hiding" }); }} className="accent-indigo-600" />
                <span className="text-sm text-slate-700">Auto-hiding separator</span>
              </label>
              {visMode === "auto" && (
                <p className="text-xs text-slate-600 bg-amber-50 border border-amber-200 rounded p-2">
                  This item will only be visible when there are other visible, non-separator items before and after it in the same group.
                </p>
              )}

              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" checked={visMode === "conditional"} onChange={() => { setVisMode("conditional"); up({ visibilityMode: "conditional" }); }} className="accent-indigo-600" />
                <span className="text-sm text-slate-700">Visible when</span>
              </label>
              {visMode === "conditional" && (
                <div className="space-y-2">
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
                </div>
              )}

            </AccordionContent>
          </AccordionItem>

          {/* ══════════════════════════════════════════════════ ALIGNMENT ═══ */}
          <AccordionItem value="alignment" className="border-b-0 border-t">
            <AccordionTrigger className="px-4 py-3 hover:bg-slate-100 text-[13px] font-semibold text-slate-700 data-[state=open]:bg-slate-100">
              Alignment
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 pt-2 bg-slate-50 space-y-4">

              {/* Text alignment */}
              <div>
                <SectionLabel>Text:</SectionLabel>
                <div className="flex rounded-full border border-slate-300 bg-white overflow-hidden">
                  {(["left", "center", "right", "justify", ""] as const).map((a, i) => {
                    const labels = ["Left", "Center", "Right", "Justify", "Inherit"];
                    const isActive = (s.textAlign === a) || (a === "" && !s.textAlign);
                    return (
                      <button key={a}
                        onClick={() => up({ textAlign: a as any || undefined })}
                        className={`flex-1 py-1.5 text-xs font-medium transition ${i > 0 ? "border-l border-slate-300" : ""} ${isActive ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-50"}`}
                      >
                        {labels[i]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Horizontal alignment */}
              <div>
                <SectionLabel>Horizontal:</SectionLabel>
                <div className="flex rounded-full border border-slate-300 bg-white overflow-hidden">
                  {(["left", "center", "right", "stretch"] as const).map((a, i) => {
                    const labels = ["Left", "Center", "Right", "Stretch"];
                    const isActive = s.horizontalAlign === a || (a === "left" && !s.horizontalAlign);
                    return (
                      <button key={a}
                        onClick={() => up({ horizontalAlign: a as any })}
                        className={`flex-1 py-1.5 text-xs font-medium transition ${i > 0 ? "border-l border-slate-300" : ""} ${isActive ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-50"}`}
                      >
                        {labels[i]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Vertical alignment */}
              <div>
                <SectionLabel>Vertical:</SectionLabel>
                <div className="flex rounded-full border border-slate-300 bg-white overflow-hidden">
                  {(["top", "center", "bottom"] as const).map((a, i) => {
                    const labels = ["Top", "Center", "Bottom"];
                    const isActive = s.verticalAlign === a || (a === "top" && !s.verticalAlign);
                    return (
                      <button key={a}
                        onClick={() => up({ verticalAlign: a as any })}
                        className={`flex-1 py-1.5 text-xs font-medium transition ${i > 0 ? "border-l border-slate-300" : ""} ${isActive ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-50"}`}
                      >
                        {labels[i]}
                      </button>
                    );
                  })}
                </div>
              </div>

            </AccordionContent>
          </AccordionItem>

          {/* ════════════════════════════════════════════════════ BORDER ═══ */}
          <AccordionItem value="border" className="border-b-0 border-t">
            <AccordionTrigger className="px-4 py-3 hover:bg-slate-100 text-[13px] font-semibold text-slate-700 data-[state=open]:bg-slate-100">
              Border
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 pt-2 bg-slate-50 space-y-3">

              {/* All row */}
              <BorderRow
                label="All"
                style={s.borderStyle || "none"}
                width={s.borderWidth ?? 0}
                color={s.borderColor || "#000000"}
                onStyleChange={(v) => borderAllSame ? applyAllBorder({ style: v }) : up({ borderStyle: v })}
                onWidthChange={(v) => borderAllSame ? applyAllBorder({ width: v }) : up({ borderWidth: v })}
                onColorChange={(v) => borderAllSame ? applyAllBorder({ color: v }) : up({ borderColor: v })}
              />

              {/* All the same checkbox */}
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={borderAllSame}
                  onChange={(e) => { setBorderAllSame(e.target.checked); up({ borderAllSame: e.target.checked }); }}
                  className="h-3.5 w-3.5 rounded accent-indigo-600"
                />
                <span className="text-xs text-slate-600">All the same</span>
              </label>

              {/* Individual sides */}
              {!borderAllSame && (
                <div className="space-y-3">
                  <BorderRow label="Left"   style={s.borderLeftStyle  || "none"} width={s.borderLeftWidth  ?? 0} color={s.borderLeftColor  || "#000000"} onStyleChange={(v) => up({ borderLeftStyle: v })}   onWidthChange={(v) => up({ borderLeftWidth: v })}   onColorChange={(v) => up({ borderLeftColor: v })} />
                  <BorderRow label="Right"  style={s.borderRightStyle || "none"} width={s.borderRightWidth ?? 0} color={s.borderRightColor || "#000000"} onStyleChange={(v) => up({ borderRightStyle: v })}  onWidthChange={(v) => up({ borderRightWidth: v })}  onColorChange={(v) => up({ borderRightColor: v })} />
                  <BorderRow label="Top"    style={s.borderTopStyle   || "none"} width={s.borderTopWidth   ?? 0} color={s.borderTopColor   || "#000000"} onStyleChange={(v) => up({ borderTopStyle: v })}    onWidthChange={(v) => up({ borderTopWidth: v })}    onColorChange={(v) => up({ borderTopColor: v })} />
                  <BorderRow label="Bottom" style={s.borderBottomStyle|| "none"} width={s.borderBottomWidth?? 0} color={s.borderBottomColor|| "#000000"} onStyleChange={(v) => up({ borderBottomStyle: v })} onWidthChange={(v) => up({ borderBottomWidth: v })} onColorChange={(v) => up({ borderBottomColor: v })} />
                </div>
              )}
              {borderAllSame && (
                <div className="space-y-3 opacity-50 pointer-events-none">
                  <BorderRow label="Left"   style={s.borderStyle || "none"} width={s.borderWidth ?? 0} color={s.borderColor || "#000000"} onStyleChange={() => {}} onWidthChange={() => {}} onColorChange={() => {}} />
                  <BorderRow label="Right"  style={s.borderStyle || "none"} width={s.borderWidth ?? 0} color={s.borderColor || "#000000"} onStyleChange={() => {}} onWidthChange={() => {}} onColorChange={() => {}} />
                  <BorderRow label="Top"    style={s.borderStyle || "none"} width={s.borderWidth ?? 0} color={s.borderColor || "#000000"} onStyleChange={() => {}} onWidthChange={() => {}} onColorChange={() => {}} />
                  <BorderRow label="Bottom" style={s.borderStyle || "none"} width={s.borderWidth ?? 0} color={s.borderColor || "#000000"} onStyleChange={() => {}} onWidthChange={() => {}} onColorChange={() => {}} />
                </div>
              )}

            </AccordionContent>
          </AccordionItem>

          {/* ═══════════════════════════════════════════════════ PADDING ═══ */}
          <AccordionItem value="padding" className="border-b-0 border-t">
            <AccordionTrigger className="px-4 py-3 hover:bg-slate-100 text-[13px] font-semibold text-slate-700 data-[state=open]:bg-slate-100">
              Padding
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 pt-2 bg-slate-50 space-y-3">

              {/* All row */}
              <div>
                <SectionLabel>All</SectionLabel>
                <div className="flex items-center gap-1">
                  <input type="number" min={0}
                    className="flex-1 rounded border border-slate-300 bg-white py-1.5 px-2 text-sm"
                    value={s.paddingAll ?? 0}
                    onChange={(e) => { if (paddingAllSame) applyAllPadding(Number(e.target.value)); else up({ paddingAll: Number(e.target.value) }); }}
                  />
                  <span className="shrink-0 rounded border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-500">px</span>
                </div>
              </div>

              {/* All the same */}
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input type="checkbox" checked={paddingAllSame}
                  onChange={(e) => { setPaddingAllSame(e.target.checked); up({ paddingAllSame: e.target.checked }); }}
                  className="h-3.5 w-3.5 rounded accent-indigo-600"
                />
                <span className="text-xs text-slate-600">All the same</span>
              </label>

              {/* Individual sides */}
              <div className={`space-y-3 ${paddingAllSame ? "opacity-50 pointer-events-none" : ""}`}>
                <PaddingRow label="Left"   value={s.paddingLeft   ?? 0} onChange={(v) => up({ paddingLeft: v })}   disabled={paddingAllSame} />
                <PaddingRow label="Right"  value={s.paddingRight  ?? 0} onChange={(v) => up({ paddingRight: v })}  disabled={paddingAllSame} />
                <PaddingRow label="Top"    value={s.paddingTop    ?? 0} onChange={(v) => up({ paddingTop: v })}    disabled={paddingAllSame} />
                <PaddingRow label="Bottom" value={s.paddingBottom ?? 0} onChange={(v) => up({ paddingBottom: v })} disabled={paddingAllSame} />
              </div>

            </AccordionContent>
          </AccordionItem>

          {/* ══════════════════════════════════════════════════════ SIZE ═══ */}
          <AccordionItem value="size" className="border-b-0 border-t">
            <AccordionTrigger className="px-4 py-3 hover:bg-slate-100 text-[13px] font-semibold text-slate-700 data-[state=open]:bg-slate-100">
              Size
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 pt-2 bg-slate-50 space-y-3">

              <div>
                <SectionLabel>Width:</SectionLabel>
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    placeholder="auto"
                    className="flex-1 rounded border border-slate-300 bg-white py-1.5 px-2 text-sm"
                    value={s.width ?? ""}
                    onChange={(e) => up({ width: e.target.value })}
                  />
                  <span className="shrink-0 rounded border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-500">px</span>
                </div>
              </div>

              <div>
                <SectionLabel>Height:</SectionLabel>
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    placeholder="auto"
                    className="flex-1 rounded border border-slate-300 bg-white py-1.5 px-2 text-sm"
                    value={s.height ?? ""}
                    onChange={(e) => up({ height: e.target.value })}
                  />
                  <span className="shrink-0 rounded border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-500">px</span>
                </div>
              </div>

            </AccordionContent>
          </AccordionItem>

          {/* ══════════════════════════════════════════════════ RENDER ═══ */}
          <AccordionItem value="render" className="border-b-0 border-t">
            <AccordionTrigger className="px-4 py-3 hover:bg-slate-100 text-[13px] font-semibold text-slate-700 data-[state=open]:bg-slate-100">
              Render
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 pt-2 bg-slate-50 space-y-3">
              <div>
                <SectionLabel>Render Mode:</SectionLabel>
                <div className="flex rounded-full border border-slate-300 bg-white overflow-hidden">
                  <button
                    onClick={() => setRenderMode("normal")}
                    className={`flex-1 py-2 text-xs font-semibold transition ${renderMode === "normal" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-50"}`}
                  >
                    Normal
                  </button>
                  <button
                    onClick={() => setRenderMode("bitmap")}
                    className={`flex-1 py-2 text-xs font-semibold border-l border-slate-300 transition ${renderMode === "bitmap" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-50"}`}
                  >
                    Bitmap
                  </button>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* ═════════════════════════════════════════ ROWS & COLUMNS ═══ */}
          <AccordionItem value="rows-cols" className="border-b-0 border-t">
            <AccordionTrigger className="px-4 py-3 hover:bg-slate-100 text-[13px] font-semibold text-slate-700 data-[state=open]:bg-slate-100">
              Rows &amp; Columns
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 pt-2 bg-slate-50 space-y-3">

              <div>
                <SectionLabel>Rows:</SectionLabel>
                <input
                  type="number"
                  min={1}
                  max={20}
                  className="w-full rounded border border-slate-300 bg-white py-1.5 px-2 text-sm"
                  value={rowCount}
                  onChange={(e) => handleRowsChange(Number(e.target.value))}
                />
              </div>

              <div>
                <SectionLabel>Columns:</SectionLabel>
                <input
                  type="number"
                  min={1}
                  max={20}
                  className="w-full rounded border border-slate-300 bg-white py-1.5 px-2 text-sm"
                  value={colCount}
                  onChange={(e) => handleColsChange(Number(e.target.value))}
                />
              </div>

              <div>
                <SectionLabel>Row Heights:</SectionLabel>
                <input
                  type="text"
                  className="w-full rounded border border-slate-300 bg-white py-1.5 px-2 text-sm"
                  value={tableRows.map(() => "auto").join(", ")}
                  readOnly
                  placeholder="auto"
                />
              </div>

              <div>
                <SectionLabel>Column Widths:</SectionLabel>
                <input
                  type="text"
                  className="w-full rounded border border-slate-300 bg-white py-1.5 px-2 text-sm"
                  value={tableRows[0]?.children?.map((c) => c.style.width || "auto").join(", ") || "auto"}
                  readOnly
                  placeholder="auto"
                />
              </div>

            </AccordionContent>
          </AccordionItem>

        </Accordion>
      </div>

      {/* ── Delete button ──────────────────────────────────────────────────── */}
      <div className="absolute bottom-0 w-full p-4 bg-white border-t border-slate-200 z-10">
        <button
          onClick={() => removeBlock(block.id)}
          className="w-full rounded-full border border-slate-300 bg-white py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          Delete
        </button>
      </div>

    </div>
  );
}

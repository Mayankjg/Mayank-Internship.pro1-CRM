import { MoreHorizontal, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { NoteItem } from "../types";

interface NotesTabProps {
  notes: NoteItem[];
  newNote: string;
  onNewNoteChange: (val: string) => void;
  onAdd: () => void;
}

export function NotesTab({ notes, newNote, onNewNoteChange, onAdd }: NotesTabProps) {
  const toText = (value: unknown) => (typeof value === "string" ? value : "");

  return (
    <div className="flex flex-col gap-3">
      {/* Add note input */}
      <div className="rounded-[10px] border border-border bg-card p-3">
        <textarea
          className="w-full resize-none bg-transparent text-sm text-foreground placeholder:text-muted-foreground/60 outline-none"
          placeholder="Write a note about this deal…"
          rows={3}
          value={newNote}
          onChange={(e) => onNewNoteChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) onAdd();
          }}
        />
        <div className="mt-2 flex items-center justify-between border-t border-border pt-2">
          <span className="text-xs text-muted-foreground/60">Ctrl+Enter to save</span>
          <Button
            size="sm"
            type="button"
            className="h-7 text-xs px-3"
            disabled={!newNote.trim()}
            onClick={onAdd}
          >
            <Plus className="size-3 mr-1" /> Add Note
          </Button>
        </div>
      </div>

      {/* Notes list */}
      {notes.length === 0 ? (
        <div className="py-8 text-center text-sm text-muted-foreground/60">No notes yet.</div>
      ) : (
        notes.map((note) => (
          <div key={note.id} className="rounded-[10px] border border-border bg-card p-3 overflow-hidden">
            <div className="mb-2 flex items-center gap-2">
              <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                {toText(note.authorInitials)}
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-xs font-semibold text-foreground">{toText(note.author)}</span>
                <span className="ml-2 text-xs text-muted-foreground/60">{toText(note.timestamp)}</span>
              </div>
              <Button size="icon-sm" variant="ghost" className="size-6 text-muted-foreground/50 hover:text-muted-foreground" type="button">
                <MoreHorizontal className="size-3.5" />
              </Button>
            </div>
            <p className="text-xs-plus leading-relaxed text-muted-foreground break-all overflow-wrap-anywhere">{toText(note.content)}</p>
          </div>
        ))
      )}
    </div>
  );
}

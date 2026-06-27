import { Button } from "@/components/ui/button";
import type { NoteItem } from "../types";

interface NotesTabProps {
  notes: NoteItem[];
  newNote: string;
  onNewNoteChange: (val: string) => void;
  onAdd?: () => void;
}

export function NotesTab({ notes, newNote, onNewNoteChange, onAdd }: NotesTabProps) {
  return (
    <div className="flex flex-col gap-3">
      {onAdd && (
        <div className="rounded-[16px] border border-[#E8E9F0] bg-white p-[16px] shadow-[0_1px_2px_rgba(20,20,40,0.03)] flex flex-col">
          <textarea
            className="w-full resize-none bg-transparent text-[14.5px] text-[#1A1B25] placeholder:text-[#A9AAB4] outline-none min-h-[72px]"
            placeholder="Add a note about this lead..."
            rows={3}
            value={newNote}
            onChange={(e) => onNewNoteChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) onAdd();
            }}
          />
          <div className="mt-2.5 flex justify-end">
            <Button
              size="sm"
              type="button"
              className="h-[38px] text-[14px] font-bold px-[18px] bg-[#5B57E0] hover:bg-[#5B57E0]/90 text-white rounded-[10px] shadow-none border-none transition-all"
              disabled={!newNote.trim()}
              onClick={onAdd}
            >
              Save note
            </Button>
          </div>
        </div>
      )}

      {notes.length === 0 ? (
        <div className="py-8 text-center text-[13.5px] text-[#A9AAB4]">No notes yet.</div>
      ) : (
        notes.map((note) => (
          <div key={note.id} className="rounded-[16px] border border-[#EFEFF4] bg-white p-[16px_20px] shadow-[0_1px_2px_rgba(20,20,40,0.01)] flex flex-col gap-[10px]">
            <p className="text-[14.5px] leading-[1.6] text-[#1A1B25] break-words whitespace-pre-wrap">{note.content}</p>
            <div className="flex items-center gap-2">
              <div className="flex w-[24px] h-[24px] shrink-0 items-center justify-center rounded-[7px] bg-[#FF8E6E] text-[11.5px] font-bold text-white">
                {note.authorInitials}
              </div>
              <div className="flex items-center text-[13.5px] font-bold text-[#8A8B96]">
                <span>{note.author}</span>
                <span className="mx-1.5 text-muted-foreground/30">·</span>
                <span className="font-semibold text-[#A9AAB4]">{note.timestamp}</span>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
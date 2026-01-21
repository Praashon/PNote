import React, { useState, useMemo } from "react";
import { Search } from "lucide-react";
import type {
  UnderstandingLibraryProps,
  LibraryNote,
} from "@/types/understanding-library";
import { NoteDetailDrawer } from "./NoteDetailDrawer";
import { cn } from "@/lib/utils";

export function UnderstandingLibrary({
  notes,
  onRevisit,
}: UnderstandingLibraryProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);

  const selectedNote = useMemo(
    () => notes.find((n) => n.id === selectedNoteId) || null,
    [notes, selectedNoteId],
  );

  const filteredNotes = useMemo(() => {
    if (!searchQuery.trim()) return notes;
    const q = searchQuery.toLowerCase();
    return notes.filter(
      (n) =>
        n.content.toLowerCase().includes(q) ||
        n.explanation.toLowerCase().includes(q),
    );
  }, [notes, searchQuery]);

  return (
    <div className="max-w-4xl mx-auto min-h-[80vh]">
      {/* Header & Search */}
      <div className="mb-12">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
          <input
            type="text"
            placeholder="Search your understanding..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-transparent border-b border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus:border-stone-400 transition-colors font-sans text-sm"
          />
        </div>
      </div>

      {/* Library List */}
      <div className="space-y-4">
        {filteredNotes.length === 0 ? (
          <div className="text-stone-400 italic py-8">
            No matching notes found.
          </div>
        ) : (
          filteredNotes.map((note) => (
            <div
              key={note.id}
              onClick={() => setSelectedNoteId(note.id)}
              className={cn(
                "group cursor-pointer py-6 border-b border-stone-100 dark:border-stone-800/50 transition-colors hover:border-stone-300 dark:hover:border-stone-700",
                // Visual Decay Logic
                note.state === "strong"
                  ? "opacity-100"
                  : note.state === "weak"
                    ? "opacity-60 hover:opacity-80"
                    : "opacity-40 hover:opacity-60 grayscale",
              )}
            >
              <h3 className="font-serif text-xl text-indigo-950 dark:text-indigo-100 mb-2 transition-colors">
                {note.content}
              </h3>
              <p className="font-sans text-stone-600 dark:text-stone-400 line-clamp-2">
                {note.explanation}
              </p>
            </div>
          ))
        )}
      </div>

      {/* Drawer */}
      {selectedNote && (
        <NoteDetailDrawer
          note={selectedNote}
          onClose={() => setSelectedNoteId(null)}
          onRevisit={onRevisit}
        />
      )}
    </div>
  );
}

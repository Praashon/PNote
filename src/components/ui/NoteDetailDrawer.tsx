import React from "react";
import { Clock, RefreshCw, X } from "lucide-react";
import type { LibraryNote } from "@/types/understanding-library";
import { cn } from "@/lib/utils";

interface NoteDetailDrawerProps {
  note: LibraryNote | null;
  onClose: () => void;
  onRevisit?: (id: string) => void;
}

export function NoteDetailDrawer({
  note,
  onClose,
  onRevisit,
}: NoteDetailDrawerProps) {
  if (!note) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-stone-900/20 backdrop-blur-sm z-40 transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div className="fixed inset-y-0 right-0 w-full sm:w-[480px] bg-white dark:bg-stone-900 shadow-2xl z-50 flex flex-col border-l border-stone-200 dark:border-stone-800 animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-stone-100 dark:border-stone-800">
          <span
            className={cn(
              "text-xs font-bold tracking-widest uppercase",
              note.state === "strong"
                ? "text-indigo-600 dark:text-indigo-400"
                : note.state === "weak"
                  ? "text-amber-600 dark:text-amber-500"
                  : "text-stone-400",
            )}
          >
            {note.state}
          </span>
          <button
            onClick={onClose}
            className="p-2 text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 transition-colors rounded-full hover:bg-stone-100 dark:hover:bg-stone-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          <div>
            <h2 className="font-serif text-2xl text-indigo-950 dark:text-indigo-100 leading-tight">
              {note.content}
            </h2>
          </div>

          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-medium text-stone-400 dark:text-stone-500 mb-2 uppercase tracking-wide">
                Why it matters
              </h3>
              <p className="text-stone-700 dark:text-stone-300 leading-relaxed">
                {note.importance}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-stone-400 dark:text-stone-500 mb-2 uppercase tracking-wide">
                Simple Explanation
              </h3>
              <p className="text-stone-700 dark:text-stone-300 leading-relaxed">
                {note.explanation}
              </p>
            </div>
          </div>

          <div className="pt-8 border-t border-stone-100 dark:border-stone-800">
            <h3 className="flex items-center gap-2 text-sm font-medium text-stone-400 dark:text-stone-500 mb-4 uppercase tracking-wide">
              <Clock className="h-4 w-4" /> History
            </h3>
            <ul className="space-y-4">
              {note.history.map((event, idx) => (
                <li key={idx} className="flex gap-4 text-sm">
                  <span className="text-stone-400 whitespace-nowrap font-mono text-xs pt-0.5">
                    {event.date}
                  </span>
                  <span className="text-stone-600 dark:text-stone-400">
                    {event.message}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-stone-100 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-900/50">
          <button
            onClick={() => onRevisit?.(note.id)}
            className="w-full py-3 px-4 flex items-center justify-center gap-2 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg text-stone-600 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all shadow-sm hover:shadow-md group"
          >
            <RefreshCw className="h-4 w-4 group-hover:rotate-180 transition-transform duration-500" />
            <span>Revisit / Relearn</span>
          </button>
          <p className="text-center text-xs text-stone-400 mt-3">
            This will open the note for rewriting.
          </p>
        </div>
      </div>
    </>
  );
}

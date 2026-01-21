"use client";

import { NoteEntry } from "@/components/ui/NoteEntry";
import { createNote, createNoteVersion, getNote } from "@/lib/api/notes";
import { useShell } from "@/components/shell/ShellContext";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import type { Note, NoteState } from "@/types/note-entry";

function NotePageContent() {
  const { toggleZenMode } = useShell();
  const router = useRouter();
  const searchParams = useSearchParams();
  const revisitId = searchParams.get("revisitId"); // This is now the NOTE id (not version)

  const [prefillData, setPrefillData] = useState<{
    content: string;
    importance: string;
    explanation: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(!!revisitId);

  useEffect(() => {
    if (revisitId) {
      async function loadRevisitNote() {
        try {
          const note = await getNote(revisitId!);
          if (note && note.versions.length > 0) {
            // Pre-fill with latest version content
            const latestVersion = note.versions[0];
            setPrefillData({
              content: latestVersion.content,
              importance: latestVersion.importance,
              explanation: latestVersion.explanation,
            });
          }
        } catch (error) {
          console.error("Failed to load note for revisit:", error);
        } finally {
          setIsLoading(false);
        }
      }
      loadRevisitNote();
    }
  }, [revisitId]);

  const handleSave = async (
    notePayload: Omit<Note, "id" | "createdAt" | "lastReviewedAt" | "state"> & {
      initialState: NoteState;
    },
  ) => {
    try {
      const state = notePayload.initialState === "strong" ? "Strong" : "Weak";

      if (revisitId) {
        // Create new version for existing note
        await createNoteVersion({
          noteId: revisitId,
          content: notePayload.content,
          importance: notePayload.importance,
          explanation: notePayload.explanation,
          initialState: state as "Strong" | "Weak",
        });
        router.replace("/library");
      } else {
        // Create new note with first version
        await createNote({
          content: notePayload.content,
          importance: notePayload.importance,
          explanation: notePayload.explanation,
          initialState: state as "Strong" | "Weak",
        });
      }
    } catch (error) {
      console.error("Failed to save note:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-pulse text-stone-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4">
      {revisitId && (
        <div className="mb-4 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg text-amber-700 dark:text-amber-300 text-sm">
          You're recommitting to this concept. This creates a new version while
          preserving your learning history.
        </div>
      )}
      <NoteEntry
        onSave={handleSave}
        onToggleZenMode={toggleZenMode}
        initialContent={prefillData?.content}
        initialImportance={prefillData?.importance}
        initialExplanation={prefillData?.explanation}
      />
    </div>
  );
}

export default function NotePage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-pulse text-stone-400">Loading...</div>
        </div>
      }
    >
      <NotePageContent />
    </Suspense>
  );
}

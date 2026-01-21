"use client";

import { NoteEntry } from "@/components/ui/NoteEntry";
import { createNote } from "@/lib/api/notes";
import { useShell } from "@/components/shell/ShellContext";
import { useRouter } from "next/navigation";
import type { Note, NoteState } from "@/types/note-entry";

export default function NotePage() {
  const { toggleZenMode } = useShell();
  const router = useRouter();

  const handleSave = async (
    notePayload: Omit<Note, "id" | "createdAt" | "lastReviewedAt" | "state"> & {
      initialState: NoteState;
    },
  ) => {
    // Map DraftNote state (confident/unsure) to API input (Strong/Weak)
    // NoteEntry passes initialState: "strong" | "weak"
    // Wait, NoteEntry onSave signature: onSave: (note: { content, importance, explanation, initialState }) => Promise<void>
    // Let's check NoteEntry implementation.

    // NoteEntry.tsx:
    // onSave?.({ content, importance, explanation, initialState });

    // createNote signature: { content, importance, explanation, initialState: "Strong" | "Weak" }

    // So the signature matches!
    try {
      await createNote({
        content: notePayload.content,
        importance: notePayload.importance,
        explanation: notePayload.explanation,
        initialState: notePayload.initialState === "strong" ? "Strong" : "Weak", // Map lowercase to Capitalized for API
      });

      // Success handling
      // NoteEntry handles its own success state (check mark), then resets.
      // Product reqs: "Note saved, success message shown, form reset".
      // Does the page need to redirect? "Flow 1... Outcome: Note saved, success message shown, form reset".
      // Requirement 2 I asked about: "Should the user stay on the same page... or redirect?".
      // User didn't answer. I will stick to "Stay on page" as per "form reset" instruction.
      // Wait, "NoteEntry" component handles the Success UI overlay.
    } catch (error) {
      console.error("Failed to save note:", error);
      // Add error handling UI if needed or toast.
    }
  };

  return (
    <div className="container mx-auto px-4">
      <NoteEntry onSave={handleSave} onToggleZenMode={toggleZenMode} />
    </div>
  );
}

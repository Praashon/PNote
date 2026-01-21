// =============================================================================
// Data Types
// =============================================================================

export type NoteState = "strong" | "weak" | "forgotten";
export type ConfidenceLevel = "confident" | "unsure";

export interface Note {
  id: string;
  content: string;
  importance: string;
  explanation: string;
  state: NoteState;
  createdAt: string;
  lastReviewedAt?: string;
}

export interface DraftNote {
  content: string;
  importance: string;
  explanation: string;
  confidence: ConfidenceLevel | null;
}

// =============================================================================
// Component Props
// =============================================================================

export interface NoteEntryProps {
  /**
   * Optional initial draft state for testing or resuming (though usually empty)
   */
  initialDraft?: DraftNote;

  /**
   * Called when the user successfully commits the note.
   * The draft is transformed into a Note payload (minus ID/timestamps which backend handles)
   */
  onSave?: (
    notePayload: Omit<Note, "id" | "createdAt" | "lastReviewedAt" | "state"> & {
      initialState: NoteState;
    },
  ) => void;

  /**
   * Called when user toggles Zen Mode
   */
  onToggleZenMode?: (isZen: boolean) => void;

  /**
   * Initial values for revisit flow (pre-fills the form)
   */
  initialContent?: string;
  initialImportance?: string;
  initialExplanation?: string;
}

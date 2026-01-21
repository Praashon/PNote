// =============================================================================
// Data Types
// =============================================================================

export type NoteState = "strong" | "weak" | "forgotten";

export interface HistoryEvent {
  date: string;
  message: string;
}

export interface LibraryNote {
  id: string;
  versionId?: string;
  content: string;
  importance: string;
  explanation: string;
  state: NoteState;
  createdAt: string;
  lastReviewedAt?: string;
  versionCount?: number;
  history: HistoryEvent[];
}

// =============================================================================
// Component Props
// =============================================================================

export interface UnderstandingLibraryProps {
  /**
   * The complete list of notes, sorted by health (Strong -> Weak -> Forgotten)
   */
  notes: LibraryNote[];

  /**
   * Called when user clicks "Revisit" on a note details panel.
   * This should trigger navigation to the Note Entry flow with pre-filled data.
   */
  onRevisit?: (noteId: string) => void;
}

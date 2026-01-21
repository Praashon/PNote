// =============================================================================
// Data Types
// =============================================================================

export type NoteState = 'strong' | 'weak' | 'forgotten'
export type ReviewOutcome = 'still-understood' | 'unsure' | 'forgotten'

export interface Note {
  id: string
  content: string
  importance: string
  explanation: string
  state: NoteState
  createdAt: string
  lastReviewedAt?: string
}

// =============================================================================
// Component Props
// =============================================================================

export interface ReviewSystemProps {
  /** 
   * The queue of notes due for this session (max 5) 
   */
  queue: Note[]
  
  /** 
   * Called when the user submits a review for a specific note.
   * This is the atomic action that should persist the review and update the note state.
   */
  onReviewSubmit?: (noteId: string, outcome: ReviewOutcome) => void
  
  /**
   * Called when the session is fully complete (queue empty)
   * Can be used to redirect or show a summary if desired (though spec says just show empty state)
   */
  onSessionComplete?: () => void
}

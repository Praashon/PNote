"use client";

import { ReviewSystem } from "@/components/ui/ReviewSystem";
import { createReview } from "@/lib/api/reviews";
import { getDueNotes } from "@/lib/api/notes";
import type { ReviewOutcome } from "@/lib/sm2";
import { useEffect, useState } from "react";

interface Note {
  id: string;
  content: string;
  importance: string;
  explanation: string;
  state: string;
  createdAt: Date;
  lastReviewedAt: Date | null;
}

export default function ReviewPage() {
  const [queue, setQueue] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadQueue() {
      try {
        const notes = await getDueNotes();
        setQueue(notes);
      } catch (error) {
        console.error("Failed to load review queue:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadQueue();
  }, []);

  const handleReviewSubmit = async (noteId: string, outcome: ReviewOutcome) => {
    try {
      await createReview({ noteId, outcome });
    } catch (error) {
      console.error("Failed to submit review:", error);
    }
  };

  const handleSessionComplete = () => {
    // Optional: Could redirect or show analytics
    console.log("Review session complete");
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-pulse text-stone-400">Loading...</div>
      </div>
    );
  }

  return (
    <ReviewSystem
      queue={queue}
      onReviewSubmit={handleReviewSubmit}
      onSessionComplete={handleSessionComplete}
    />
  );
}

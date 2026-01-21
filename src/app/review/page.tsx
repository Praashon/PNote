"use client";

import { ReviewSystem } from "@/components/ui/ReviewSystem";
import { createReview } from "@/lib/api/reviews";
import { getDueNotes } from "@/lib/api/notes";
import type { ReviewOutcome } from "@/lib/sm2";
import { useEffect, useState } from "react";

interface ReviewableVersion {
  id: string; // Version ID
  noteId: string;
  content: string;
  importance: string;
  explanation: string;
  state: string;
  createdAt: Date;
  lastReviewedAt: Date | null;
}

export default function ReviewPage() {
  const [queue, setQueue] = useState<ReviewableVersion[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadQueue() {
      try {
        const versions = await getDueNotes();
        setQueue(versions);
      } catch (error) {
        console.error("Failed to load review queue:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadQueue();
  }, []);

  const handleReviewSubmit = async (
    versionId: string,
    outcome: ReviewOutcome,
  ) => {
    try {
      // Now passing versionId to createReview
      await createReview({ versionId, outcome });
    } catch (error) {
      console.error("Failed to submit review:", error);
    }
  };

  const handleSessionComplete = () => {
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

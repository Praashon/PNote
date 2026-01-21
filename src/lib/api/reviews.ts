"use server";

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { calculateSM2, outcomeToState, type ReviewOutcome } from "@/lib/sm2";

export async function createReview(data: {
  noteId: string;
  outcome: ReviewOutcome;
}) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const note = await db.note.findFirst({
    where: { id: data.noteId, userId: session.user.id },
  });

  if (!note) throw new Error("Note not found or unauthorized");

  // Calculate new SM-2 parameters
  const sm2Result = calculateSM2(
    {
      easeFactor: note.easeFactor,
      interval: note.interval,
      repetitions: note.repetitions,
    },
    data.outcome,
  );

  // Map outcome to state
  const newState = outcomeToState(data.outcome);

  // Atomic transaction
  return await db.$transaction(async (tx) => {
    // Create review record
    const review = await tx.review.create({
      data: {
        noteId: data.noteId,
        outcome: data.outcome,
      },
    });

    // Update note with new SM-2 parameters and state
    await tx.note.update({
      where: { id: data.noteId },
      data: {
        state: newState,
        lastReviewedAt: new Date(),
        nextReviewDate: sm2Result.nextReviewDate,
        easeFactor: sm2Result.easeFactor,
        interval: sm2Result.interval,
        repetitions: sm2Result.repetitions,
      },
    });

    return review;
  });
}

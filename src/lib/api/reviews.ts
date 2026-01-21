"use server";

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { calculateSM2, outcomeToState, type ReviewOutcome } from "@/lib/sm2";

/**
 * Create a review for a specific note version
 */
export async function createReview(data: {
  versionId: string;
  outcome: ReviewOutcome;
}) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  // Find the version and verify ownership via note
  const version = await db.noteVersion.findFirst({
    where: { id: data.versionId },
    include: {
      note: true,
    },
  });

  if (!version || version.note.userId !== session.user.id) {
    throw new Error("Version not found or unauthorized");
  }

  // Calculate new SM-2 parameters
  const sm2Result = calculateSM2(
    {
      easeFactor: version.easeFactor,
      interval: version.interval,
      repetitions: version.repetitions,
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
        versionId: data.versionId,
        outcome: data.outcome,
      },
    });

    // Update version with new SM-2 parameters and state
    await tx.noteVersion.update({
      where: { id: data.versionId },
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

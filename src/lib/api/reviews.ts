import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function createReview(data: {
  noteId: string;
  outcome: "Yes" | "Unsure" | "No";
}) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const note = await db.note.findFirst({
    where: { id: data.noteId, userId: session.user.id },
  });

  if (!note) throw new Error("Note not found or unauthorized");

  // Determine new state
  let newState = note.state;
  if (data.outcome === "No") {
    newState = "Forgotten";
  } else if (data.outcome === "Unsure") {
    newState = "Weak";
  } else if (data.outcome === "Yes") {
    newState = "Strong";
  }

  // Atomic transaction
  return await db.$transaction(async (tx) => {
    const review = await tx.review.create({
      data: {
        noteId: data.noteId,
        outcome: data.outcome,
      },
    });

    await tx.note.update({
      where: { id: data.noteId },
      data: {
        state: newState,
        lastReviewedAt: new Date(),
      },
    });

    return review;
  });
}

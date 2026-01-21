"use server";

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function createNote(data: {
  content: string;
  importance: string;
  explanation: string;
  initialState?: "Strong" | "Weak";
}) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  if (!data.content || !data.importance || !data.explanation) {
    throw new Error("Missing required fields");
  }

  return await db.note.create({
    data: {
      content: data.content,
      importance: data.importance,
      explanation: data.explanation,
      userId: session.user.id,
      state: data.initialState || "Strong",
    },
  });
}

export async function getNotes() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  return await db.note.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });
}

export async function getNote(id: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  return await db.note.findFirst({
    where: {
      id,
      userId: session.user.id,
    },
  });
}

export async function deleteNote(id: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  // Verify ownership before delete (Prisma deleteMany with where clause enforces it, but findUnique + delete preferred for check)
  // Actually deleteMany is safe: if no note matches id+userId, nothing deleted.
  // But usually we want to throw if not found?
  // User prompt: "CRUD access". Simple delete is fine.

  const count = await db.note.deleteMany({
    where: {
      id,
      userId: session.user.id,
    },
  });

  if (count.count === 0) {
    throw new Error("Note not found or unauthorized");
  }

  return true;
}

/**
 * Get notes due for review (max 5 per session)
 * Notes are due if: nextReviewDate <= now OR nextReviewDate is null (never reviewed)
 */
export async function getDueNotes() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const now = new Date();

  const notes = await db.note.findMany({
    where: {
      userId: session.user.id,
      OR: [{ nextReviewDate: { lte: now } }, { nextReviewDate: null }],
    },
    orderBy: [
      { nextReviewDate: "asc" }, // Oldest due first
      { createdAt: "asc" }, // Then by creation date
    ],
    take: 5, // Max 5 per session
  });

  return notes;
}

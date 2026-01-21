"use server";

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

/**
 * Create a new note with its first version
 */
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

  const state = data.initialState || "Strong";

  // Create note with first version in a transaction
  return await db.$transaction(async (tx) => {
    // Ensure user exists (handles case where DB was reset but session still has old userId)
    await tx.user.upsert({
      where: { id: session.user!.id },
      update: {},
      create: {
        id: session.user!.id,
        email: session.user!.email || `user-${session.user!.id}@temp.local`,
      },
    });

    const note = await tx.note.create({
      data: {
        userId: session.user!.id,
      },
    });

    const version = await tx.noteVersion.create({
      data: {
        noteId: note.id,
        versionNumber: 1,
        content: data.content,
        importance: data.importance,
        explanation: data.explanation,
        initialState: state,
        state: state,
      },
    });

    // Update note with current version reference
    await tx.note.update({
      where: { id: note.id },
      data: { currentVersionId: version.id },
    });

    return { note, version };
  });
}

/**
 * Create a new version for an existing note (recommit/revisit)
 */
export async function createNoteVersion(data: {
  noteId: string;
  content: string;
  importance: string;
  explanation: string;
  initialState?: "Strong" | "Weak";
}) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  // Verify note ownership
  const note = await db.note.findFirst({
    where: { id: data.noteId, userId: session.user.id },
    include: { versions: { orderBy: { versionNumber: "desc" }, take: 1 } },
  });

  if (!note) throw new Error("Note not found or unauthorized");

  const state = data.initialState || "Strong";
  const nextVersionNumber = (note.versions[0]?.versionNumber || 0) + 1;

  return await db.$transaction(async (tx) => {
    const version = await tx.noteVersion.create({
      data: {
        noteId: data.noteId,
        versionNumber: nextVersionNumber,
        content: data.content,
        importance: data.importance,
        explanation: data.explanation,
        initialState: state,
        state: state,
      },
    });

    await tx.note.update({
      where: { id: data.noteId },
      data: { currentVersionId: version.id },
    });

    return version;
  });
}

export async function getNotes() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  return await db.note.findMany({
    where: { userId: session.user.id },
    include: {
      versions: {
        orderBy: { versionNumber: "desc" },
        take: 1,
      },
    },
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
    include: {
      versions: {
        orderBy: { versionNumber: "desc" },
      },
    },
  });
}

export async function deleteNote(id: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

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
 * Get versions due for review (max 5 per session)
 * A version is due if: nextReviewDate <= now OR nextReviewDate is null (never reviewed)
 */
export async function getDueNotes() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const now = new Date();

  // Get notes with their current (latest) versions that are due
  const notes = await db.note.findMany({
    where: { userId: session.user.id },
    include: {
      versions: {
        orderBy: { versionNumber: "desc" },
        take: 1,
      },
    },
  });

  // Filter to notes where current version is due for review
  const dueNotes = notes
    .filter((note) => {
      const currentVersion = note.versions[0];
      if (!currentVersion) return false;
      if (!currentVersion.nextReviewDate) return true; // Never reviewed
      return currentVersion.nextReviewDate <= now;
    })
    .map((note) => {
      const v = note.versions[0];
      return {
        id: v.id, // Version ID for review
        noteId: note.id,
        content: v.content,
        importance: v.importance,
        explanation: v.explanation,
        state: v.state,
        createdAt: v.createdAt,
        lastReviewedAt: v.lastReviewedAt,
        nextReviewDate: v.nextReviewDate,
      };
    })
    .sort((a, b) => {
      // Sort by nextReviewDate (null/oldest first)
      const dateA = a.nextReviewDate?.getTime() ?? 0;
      const dateB = b.nextReviewDate?.getTime() ?? 0;
      return dateA - dateB;
    })
    .slice(0, 5);

  return dueNotes;
}

/**
 * Get all notes with derived history for Understanding Library
 * Sorted by: Forgotten → Weak → Strong, then by nextReviewDate
 */
export async function getAllNotesWithHistory() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const notes = await db.note.findMany({
    where: { userId: session.user.id },
    include: {
      versions: {
        orderBy: { versionNumber: "desc" },
        include: {
          reviews: {
            orderBy: { createdAt: "desc" },
            take: 30,
          },
        },
      },
    },
  });

  // Get current version for each note and prepare library format
  const libraryNotes = notes
    .filter((note) => note.versions.length > 0)
    .map((note) => {
      const currentVersion = note.versions[0];
      const allVersions = note.versions;

      // Build history from all versions and their reviews
      const history: { date: string; message: string }[] = [];

      allVersions.forEach((version, versionIndex) => {
        // Add reviews for this version
        version.reviews.forEach((review) => {
          history.push({
            date: review.createdAt.toISOString().split("T")[0],
            message: getReviewMessage(review.outcome),
          });
        });

        // Add version creation event
        history.push({
          date: version.createdAt.toISOString().split("T")[0],
          message:
            versionIndex === allVersions.length - 1
              ? "Created note"
              : `Recommitted (version ${version.versionNumber})`,
        });
      });

      // Sort history by date descending
      history.sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
      );

      return {
        id: note.id,
        versionId: currentVersion.id,
        content: currentVersion.content,
        importance: currentVersion.importance,
        explanation: currentVersion.explanation,
        state: currentVersion.state.toLowerCase() as
          | "strong"
          | "weak"
          | "forgotten",
        createdAt: note.createdAt.toISOString(),
        lastReviewedAt: currentVersion.lastReviewedAt?.toISOString(),
        nextReviewDate: currentVersion.nextReviewDate?.toISOString(),
        versionCount: allVersions.length,
        history,
      };
    });

  // Sort by state priority: Forgotten (0) → Weak (1) → Strong (2)
  const statePriority: Record<string, number> = {
    forgotten: 0,
    weak: 1,
    strong: 2,
  };

  libraryNotes.sort((a, b) => {
    const priorityA = statePriority[a.state] ?? 3;
    const priorityB = statePriority[b.state] ?? 3;
    if (priorityA !== priorityB) return priorityA - priorityB;

    // Within same state, sort by nextReviewDate
    const dateA = a.nextReviewDate ? new Date(a.nextReviewDate).getTime() : 0;
    const dateB = b.nextReviewDate ? new Date(b.nextReviewDate).getTime() : 0;
    if (a.state === "forgotten") {
      const lastA = a.lastReviewedAt ? new Date(a.lastReviewedAt).getTime() : 0;
      const lastB = b.lastReviewedAt ? new Date(b.lastReviewedAt).getTime() : 0;
      return lastA - lastB;
    }
    return dateA - dateB;
  });

  return libraryNotes;
}

function getReviewMessage(outcome: string): string {
  switch (outcome) {
    case "still-understood":
      return "Reconfirmed understanding";
    case "unsure":
      return "Marked unsure during review";
    case "forgotten":
      return "Forgotten during review";
    default:
      return `Reviewed: ${outcome}`;
  }
}

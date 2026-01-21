import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function createFlag(data: {
  noteId: string;
  type: string;
  text: string;
  linkedNoteId?: string;
}) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const note = await db.note.findFirst({
    where: { id: data.noteId, userId: session.user.id },
  });

  if (!note) throw new Error("Note not found or unauthorized");

  if (data.linkedNoteId) {
    const linkedNote = await db.note.findFirst({
      where: { id: data.linkedNoteId, userId: session.user.id },
    });
    if (!linkedNote) throw new Error("Linked note not found or unauthorized");
  }

  return await db.flag.create({
    data: {
      noteId: data.noteId,
      type: data.type,
      text: data.text,
      linkedNoteId: data.linkedNoteId,
      status: "Active",
    },
  });
}

export async function acknowledgeFlag(id: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  // Verify ownership via note relation
  const flag = await db.flag.findFirst({
    where: {
      id,
      note: {
        userId: session.user.id,
      },
    },
  });

  if (!flag) throw new Error("Flag not found or unauthorized");

  return await db.flag.update({
    where: { id },
    data: { status: "Acknowledged" },
  });
}

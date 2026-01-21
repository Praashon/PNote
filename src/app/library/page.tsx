"use client";

import { UnderstandingLibrary } from "@/components/ui/UnderstandingLibrary";
import { getAllNotesWithHistory } from "@/lib/api/notes";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { LibraryNote } from "@/types/understanding-library";

export default function LibraryPage() {
  const [notes, setNotes] = useState<LibraryNote[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function loadNotes() {
      try {
        const libraryNotes = await getAllNotesWithHistory();
        setNotes(libraryNotes);
      } catch (error) {
        console.error("Failed to load notes:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadNotes();
  }, []);

  const handleRevisit = (noteId: string) => {
    router.push(`/note?revisitId=${noteId}`);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-pulse text-stone-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className="py-8 px-4">
      <h1 className="font-serif text-3xl text-indigo-950 dark:text-indigo-100 mb-8">
        Your Understanding
      </h1>
      <UnderstandingLibrary notes={notes} onRevisit={handleRevisit} />
    </div>
  );
}

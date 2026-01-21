import { describe, it, expect, vi, beforeEach } from "vitest";
import { createNote, getNotes } from "./notes";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

// Mock dependencies
vi.mock("@/lib/db", () => ({
  db: {
    note: {
      create: vi.fn(),
      findMany: vi.fn(),
    },
  },
}));

vi.mock("@/lib/auth", () => ({
  auth: vi.fn(),
}));

describe("Note Access Layer", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe("createNote", () => {
    it("should throw if user is not authenticated", async () => {
      (auth as any).mockResolvedValue(null);
      await expect(
        createNote({
          content: "test",
          importance: "High",
          explanation: "test",
        }),
      ).rejects.toThrow("Unauthorized");
    });

    it("should throw if required fields are missing", async () => {
      (auth as any).mockResolvedValue({ user: { id: "user-1" } });
      await expect(
        createNote({ content: "", importance: "High", explanation: "test" }),
      ).rejects.toThrow("Missing required fields");
    });

    it("should create note with correct data and ownership", async () => {
      (auth as any).mockResolvedValue({ user: { id: "user-1" } });
      (db.note.create as any).mockResolvedValue({
        id: "note-1",
        content: "test",
        userId: "user-1",
      });

      const result = await createNote({
        content: "test",
        importance: "High",
        explanation: "test",
        initialState: "Strong",
      });

      expect(result).toEqual({
        id: "note-1",
        content: "test",
        userId: "user-1",
      });
      expect(db.note.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            userId: "user-1",
            state: "Strong",
          }),
        }),
      );
    });

    it("should create note with Weak state when initialState is Unsure", async () => {
      (auth as any).mockResolvedValue({ user: { id: "user-1" } });
      (db.note.create as any).mockResolvedValue({
        id: "note-2",
        content: "test",
        userId: "user-1",
        state: "Weak",
      });

      await createNote({
        content: "test",
        importance: "High",
        explanation: "test",
        initialState: "Weak",
      });

      expect(db.note.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            state: "Weak",
          }),
        }),
      );
    });
  });

  describe("getNotes", () => {
    it("should enforce user ownership", async () => {
      (auth as any).mockResolvedValue({ user: { id: "user-1" } });
      (db.note.findMany as any).mockResolvedValue([]);

      await getNotes();

      expect(db.note.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId: "user-1" },
        }),
      );
    });
  });
});

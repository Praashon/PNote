import { describe, it, expect, vi, beforeEach } from "vitest";
import { createNote, getNotes } from "./notes";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

// Mock dependencies - now includes noteVersion and $transaction
vi.mock("@/lib/db", () => ({
  db: {
    note: {
      create: vi.fn(),
      findMany: vi.fn(),
      update: vi.fn(),
    },
    noteVersion: {
      create: vi.fn(),
    },
    $transaction: vi.fn((callback) =>
      callback({
        note: {
          create: vi.fn(() => ({ id: "note-1" })),
          update: vi.fn(),
        },
        noteVersion: {
          create: vi.fn(() => ({ id: "version-1", versionNumber: 1 })),
        },
      }),
    ),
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

    it("should create note with version via transaction", async () => {
      (auth as any).mockResolvedValue({ user: { id: "user-1" } });

      const mockTx = {
        note: {
          create: vi.fn(() => ({ id: "note-1" })),
          update: vi.fn(),
        },
        noteVersion: {
          create: vi.fn(() => ({ id: "version-1", versionNumber: 1 })),
        },
      };
      (db.$transaction as any).mockImplementation((callback: any) =>
        callback(mockTx),
      );

      const result = await createNote({
        content: "test",
        importance: "High",
        explanation: "test",
        initialState: "Strong",
      });

      expect(result.note.id).toBe("note-1");
      expect(result.version.id).toBe("version-1");
      expect(mockTx.note.create).toHaveBeenCalled();
      expect(mockTx.noteVersion.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            content: "test",
            state: "Strong",
            initialState: "Strong",
          }),
        }),
      );
    });

    it("should create note with Weak state when initialState is Weak", async () => {
      (auth as any).mockResolvedValue({ user: { id: "user-1" } });

      const mockTx = {
        note: {
          create: vi.fn(() => ({ id: "note-2" })),
          update: vi.fn(),
        },
        noteVersion: {
          create: vi.fn(() => ({ id: "version-2", versionNumber: 1 })),
        },
      };
      (db.$transaction as any).mockImplementation((callback: any) =>
        callback(mockTx),
      );

      await createNote({
        content: "test",
        importance: "High",
        explanation: "test",
        initialState: "Weak",
      });

      expect(mockTx.noteVersion.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            state: "Weak",
            initialState: "Weak",
          }),
        }),
      );
    });
  });

  describe("getNotes", () => {
    it("should enforce user ownership and include versions", async () => {
      (auth as any).mockResolvedValue({ user: { id: "user-1" } });
      (db.note.findMany as any).mockResolvedValue([]);

      await getNotes();

      expect(db.note.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId: "user-1" },
          include: expect.objectContaining({
            versions: expect.any(Object),
          }),
        }),
      );
    });
  });
});

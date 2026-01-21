import { describe, it, expect, vi, beforeEach } from "vitest";
import { createReview } from "./reviews";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

vi.mock("@/lib/db", () => ({
  db: {
    note: {
      findFirst: vi.fn(),
      update: vi.fn(),
    },
    review: {
      create: vi.fn(),
    },
    $transaction: vi.fn((callback) => callback(db)),
  },
}));

vi.mock("@/lib/auth", () => ({
  auth: vi.fn(),
}));

describe("Review Business Logic with SM-2", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  const mockNote = {
    id: "n1",
    state: "Strong",
    userId: "u1",
    easeFactor: 2.5,
    interval: 6,
    repetitions: 2,
  };

  it("should transition state to Forgotten on 'forgotten' outcome", async () => {
    (auth as any).mockResolvedValue({ user: { id: "u1" } });
    (db.note.findFirst as any).mockResolvedValue(mockNote);

    await createReview({ noteId: "n1", outcome: "forgotten" });

    expect(db.note.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ state: "Forgotten" }),
      }),
    );
  });

  it("should transition state to Weak on 'unsure' outcome", async () => {
    (auth as any).mockResolvedValue({ user: { id: "u1" } });
    (db.note.findFirst as any).mockResolvedValue(mockNote);

    await createReview({ noteId: "n1", outcome: "unsure" });

    expect(db.note.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ state: "Weak" }),
      }),
    );
  });

  it("should transition state to Strong on 'still-understood' outcome", async () => {
    (auth as any).mockResolvedValue({ user: { id: "u1" } });
    (db.note.findFirst as any).mockResolvedValue({
      ...mockNote,
      state: "Weak",
    });

    await createReview({ noteId: "n1", outcome: "still-understood" });

    expect(db.note.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ state: "Strong" }),
      }),
    );
  });

  it("should update SM-2 fields on review", async () => {
    (auth as any).mockResolvedValue({ user: { id: "u1" } });
    (db.note.findFirst as any).mockResolvedValue(mockNote);

    await createReview({ noteId: "n1", outcome: "still-understood" });

    expect(db.note.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          nextReviewDate: expect.any(Date),
          easeFactor: expect.any(Number),
          interval: expect.any(Number),
          repetitions: expect.any(Number),
        }),
      }),
    );
  });
});

import { describe, it, expect, vi, beforeEach } from "vitest";
import { createReview } from "./reviews";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

vi.mock("@/lib/db", () => ({
  db: {
    noteVersion: {
      findFirst: vi.fn(),
      update: vi.fn(),
    },
    review: {
      create: vi.fn(),
    },
    $transaction: vi.fn((callback) =>
      callback({
        noteVersion: { update: vi.fn() },
        review: { create: vi.fn(() => ({ id: "review-1" })) },
      }),
    ),
  },
}));

vi.mock("@/lib/auth", () => ({
  auth: vi.fn(),
}));

describe("Review Business Logic with SM-2 (NoteVersion)", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  const mockVersion = {
    id: "v1",
    noteId: "n1",
    state: "Strong",
    easeFactor: 2.5,
    interval: 6,
    repetitions: 2,
    note: { userId: "u1" },
  };

  it("should transition state to Forgotten on 'forgotten' outcome", async () => {
    (auth as any).mockResolvedValue({ user: { id: "u1" } });
    (db.noteVersion.findFirst as any).mockResolvedValue(mockVersion);

    const mockTx = {
      noteVersion: { update: vi.fn() },
      review: { create: vi.fn(() => ({ id: "review-1" })) },
    };
    (db.$transaction as any).mockImplementation((callback: any) =>
      callback(mockTx),
    );

    await createReview({ versionId: "v1", outcome: "forgotten" });

    expect(mockTx.noteVersion.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ state: "Forgotten" }),
      }),
    );
  });

  it("should transition state to Weak on 'unsure' outcome", async () => {
    (auth as any).mockResolvedValue({ user: { id: "u1" } });
    (db.noteVersion.findFirst as any).mockResolvedValue(mockVersion);

    const mockTx = {
      noteVersion: { update: vi.fn() },
      review: { create: vi.fn(() => ({ id: "review-1" })) },
    };
    (db.$transaction as any).mockImplementation((callback: any) =>
      callback(mockTx),
    );

    await createReview({ versionId: "v1", outcome: "unsure" });

    expect(mockTx.noteVersion.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ state: "Weak" }),
      }),
    );
  });

  it("should transition state to Strong on 'still-understood' outcome", async () => {
    (auth as any).mockResolvedValue({ user: { id: "u1" } });
    (db.noteVersion.findFirst as any).mockResolvedValue({
      ...mockVersion,
      state: "Weak",
    });

    const mockTx = {
      noteVersion: { update: vi.fn() },
      review: { create: vi.fn(() => ({ id: "review-1" })) },
    };
    (db.$transaction as any).mockImplementation((callback: any) =>
      callback(mockTx),
    );

    await createReview({ versionId: "v1", outcome: "still-understood" });

    expect(mockTx.noteVersion.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ state: "Strong" }),
      }),
    );
  });

  it("should update SM-2 fields on review", async () => {
    (auth as any).mockResolvedValue({ user: { id: "u1" } });
    (db.noteVersion.findFirst as any).mockResolvedValue(mockVersion);

    const mockTx = {
      noteVersion: { update: vi.fn() },
      review: { create: vi.fn(() => ({ id: "review-1" })) },
    };
    (db.$transaction as any).mockImplementation((callback: any) =>
      callback(mockTx),
    );

    await createReview({ versionId: "v1", outcome: "still-understood" });

    expect(mockTx.noteVersion.update).toHaveBeenCalledWith(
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

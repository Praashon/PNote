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
    $transaction: vi.fn((callback) => callback(db)), // Mock transaction to run callback immediately
  },
}));

vi.mock("@/lib/auth", () => ({
  auth: vi.fn(),
}));

describe("Review Business Logic", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("should transition state correctly for No outcome", async () => {
    (auth as any).mockResolvedValue({ user: { id: "u1" } });
    (db.note.findFirst as any).mockResolvedValue({
      id: "n1",
      state: "Strong",
      userId: "u1",
    });

    await createReview({ noteId: "n1", outcome: "No" });

    expect(db.note.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ state: "Forgotten" }),
      }),
    );
  });

  it("should transition state correctly for Unsure outcome", async () => {
    (auth as any).mockResolvedValue({ user: { id: "u1" } });
    (db.note.findFirst as any).mockResolvedValue({
      id: "n1",
      state: "Strong",
      userId: "u1",
    });

    await createReview({ noteId: "n1", outcome: "Unsure" });

    expect(db.note.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ state: "Weak" }),
      }),
    );
  });

  it("should transition state correctly for Yes outcome", async () => {
    (auth as any).mockResolvedValue({ user: { id: "u1" } });
    (db.note.findFirst as any).mockResolvedValue({
      id: "n1",
      state: "Weak",
      userId: "u1",
    });

    await createReview({ noteId: "n1", outcome: "Yes" });

    expect(db.note.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ state: "Strong" }),
      }),
    );
  });
});

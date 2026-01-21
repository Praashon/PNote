import { describe, it, expect } from "vitest";
import { calculateSM2, outcomeToState } from "./sm2";

describe("SM-2 Algorithm", () => {
  describe("calculateSM2", () => {
    it("increases interval after successful review (still-understood)", () => {
      const input = { easeFactor: 2.5, interval: 1, repetitions: 0 };
      const result = calculateSM2(input, "still-understood");

      expect(result.repetitions).toBe(1);
      expect(result.interval).toBe(1); // First success = 1 day
      expect(result.easeFactor).toBeGreaterThan(2.5); // EF increases with quality 5
    });

    it("progresses to 6-day interval on second success", () => {
      const input = { easeFactor: 2.5, interval: 1, repetitions: 1 };
      const result = calculateSM2(input, "still-understood");

      expect(result.repetitions).toBe(2);
      expect(result.interval).toBe(6); // Second success = 6 days
    });

    it("multiplies interval by ease factor on third+ success", () => {
      const input = { easeFactor: 2.5, interval: 6, repetitions: 2 };
      const result = calculateSM2(input, "still-understood");

      expect(result.repetitions).toBe(3);
      expect(result.interval).toBe(15); // 6 * 2.5 = 15
    });

    it("resets on forgotten outcome", () => {
      const input = { easeFactor: 2.5, interval: 30, repetitions: 5 };
      const result = calculateSM2(input, "forgotten");

      expect(result.repetitions).toBe(0);
      expect(result.interval).toBe(1); // Reset to 1 day
      expect(result.easeFactor).toBeLessThan(2.5); // EF decreases
    });

    it("maintains progress but reduces ease on unsure", () => {
      const input = { easeFactor: 2.5, interval: 6, repetitions: 2 };
      const result = calculateSM2(input, "unsure");

      expect(result.repetitions).toBe(3); // Still advances
      expect(result.interval).toBe(15); // Still multiplies
      expect(result.easeFactor).toBeLessThan(2.5); // But EF decreases
    });

    it("never lets ease factor drop below 1.3", () => {
      const input = { easeFactor: 1.3, interval: 1, repetitions: 0 };
      const result = calculateSM2(input, "forgotten");

      expect(result.easeFactor).toBeGreaterThanOrEqual(1.3);
    });

    it("calculates next review date correctly", () => {
      const input = { easeFactor: 2.5, interval: 1, repetitions: 0 };
      const before = new Date();
      const result = calculateSM2(input, "still-understood");
      const after = new Date();

      // Next review should be ~1 day from now
      const expectedMin = new Date(before);
      expectedMin.setDate(expectedMin.getDate() + 1);

      expect(result.nextReviewDate.getTime()).toBeGreaterThanOrEqual(
        expectedMin.getTime() - 1000,
      );
    });
  });

  describe("outcomeToState", () => {
    it("maps still-understood to Strong", () => {
      expect(outcomeToState("still-understood")).toBe("Strong");
    });

    it("maps unsure to Weak", () => {
      expect(outcomeToState("unsure")).toBe("Weak");
    });

    it("maps forgotten to Forgotten", () => {
      expect(outcomeToState("forgotten")).toBe("Forgotten");
    });
  });
});

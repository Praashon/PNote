/**
 * SM-2 Spaced Repetition Algorithm Implementation
 *
 * Based on the SuperMemo 2 algorithm by Piotr Wozniak.
 * Quality grades: 0-5 (0-2 = failure, 3-5 = success)
 *
 * Our mapping:
 * - forgotten (quality 1): Reset repetitions, short interval
 * - unsure (quality 3): Maintain but don't advance much
 * - still-understood (quality 5): Advance with full confidence
 */

export type ReviewOutcome = "still-understood" | "unsure" | "forgotten";

export interface SM2Input {
  easeFactor: number;
  interval: number;
  repetitions: number;
}

export interface SM2Output {
  easeFactor: number;
  interval: number;
  repetitions: number;
  nextReviewDate: Date;
}

/**
 * Map review outcome to SM-2 quality grade (0-5)
 */
function outcomeToQuality(outcome: ReviewOutcome): number {
  switch (outcome) {
    case "still-understood":
      return 5;
    case "unsure":
      return 3;
    case "forgotten":
      return 1;
  }
}

/**
 * Calculate new SM-2 parameters based on review outcome
 */
export function calculateSM2(
  input: SM2Input,
  outcome: ReviewOutcome,
): SM2Output {
  const quality = outcomeToQuality(outcome);

  let { easeFactor, interval, repetitions } = input;

  // If quality < 3, reset (failed recall)
  if (quality < 3) {
    repetitions = 0;
    interval = 1; // Review tomorrow
  } else {
    // Successful recall
    repetitions += 1;

    if (repetitions === 1) {
      interval = 1;
    } else if (repetitions === 2) {
      interval = 6;
    } else {
      interval = Math.round(interval * easeFactor);
    }
  }

  // Update ease factor using SM-2 formula
  // EF' = EF + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
  const efDelta = 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02);
  easeFactor = Math.max(1.3, easeFactor + efDelta);

  // Calculate next review date
  const nextReviewDate = new Date();
  nextReviewDate.setDate(nextReviewDate.getDate() + interval);

  return {
    easeFactor,
    interval,
    repetitions,
    nextReviewDate,
  };
}

/**
 * Map review outcome to note state
 */
export function outcomeToState(outcome: ReviewOutcome): string {
  switch (outcome) {
    case "still-understood":
      return "Strong";
    case "unsure":
      return "Weak";
    case "forgotten":
      return "Forgotten";
  }
}

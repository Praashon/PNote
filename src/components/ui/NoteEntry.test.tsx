import { describe, it, expect, vi } from "vitest";
import "@testing-library/jest-dom";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { NoteEntry } from "./NoteEntry";
import userEvent from "@testing-library/user-event";

describe("NoteEntry Component", () => {
  it("renders correctly", () => {
    render(<NoteEntry onSave={vi.fn()} onToggleZenMode={vi.fn()} />);

    expect(
      screen.getByPlaceholderText(/Write your thought/i),
    ).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(/It changes how I view/i),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Commit Note/i })).toBeDisabled();
  });

  it("validates explanation length and enables save", async () => {
    const onSave = vi.fn();
    render(<NoteEntry onSave={onSave} onToggleZenMode={vi.fn()} />);
    const user = userEvent.setup();

    // Fill main content
    await user.type(
      screen.getByPlaceholderText(/Write your thought/i),
      "Test Content",
    );

    // Fill importance (assuming it appears after content interaction or is available)
    // Note: The UI might have fade-in, but RTL handles hidden elements if not checking visibility strictly or if it waits.
    // Let's assume fields are accessible.

    const importanceInput = screen.getByPlaceholderText(
      /It changes how I view/i,
    );
    await user.type(importanceInput, "Test Importance");

    // Fill explanation (short)
    const explanationInput = screen.getByPlaceholderText(
      /Imagine you are teaching a beginner/i,
    );
    await user.type(explanationInput, "Too short");

    // Select confidence
    await user.click(screen.getByRole("button", { name: /Confident/i }));

    expect(screen.getByRole("button", { name: /Commit Note/i })).toBeDisabled();

    // Make explanation long enough (>30 chars)
    await user.clear(explanationInput);
    await user.type(
      explanationInput,
      "This is a sufficiently long explanation to pass the validation check.",
    );

    expect(screen.getByRole("button", { name: /Commit Note/i })).toBeEnabled();

    // Commit
    await user.click(screen.getByRole("button", { name: /Commit Note/i }));

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        content: "Test Content",
        importance: "Test Importance",
        explanation:
          "This is a sufficiently long explanation to pass the validation check.",
        initialState: "strong",
      }),
    );
  });

  it("toggles zen mode", async () => {
    const onToggleZenMode = vi.fn();
    render(<NoteEntry onSave={vi.fn()} onToggleZenMode={onToggleZenMode} />);
    const user = userEvent.setup();

    const zenButton = screen.getByRole("button", { name: /Focus Mode/i });
    await user.click(zenButton);

    expect(onToggleZenMode).toHaveBeenCalled();
  });
});

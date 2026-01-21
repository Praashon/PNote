import React, { useState, useEffect } from "react";
import { Bold, Italic, Maximize2, Minimize2, Check } from "lucide-react";
import type {
  NoteEntryProps,
  ConfidenceLevel,
  NoteState,
} from "@/types/note-entry";
import { cn } from "@/lib/utils";

export function NoteEntry({
  initialDraft,
  onSave,
  onToggleZenMode,
  initialContent,
  initialImportance,
  initialExplanation,
}: NoteEntryProps) {
  // State
  const [content, setContent] = useState(
    initialContent || initialDraft?.content || "",
  );
  const [importance, setImportance] = useState(
    initialImportance || initialDraft?.importance || "",
  );
  const [explanation, setExplanation] = useState(
    initialExplanation || initialDraft?.explanation || "",
  );
  const [confidence, setConfidence] = useState<ConfidenceLevel | null>(
    initialDraft?.confidence || null,
  );
  const [isZen, setIsZen] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  // Handlers
  const handleZenToggle = () => {
    const newState = !isZen;
    setIsZen(newState);
    onToggleZenMode?.(newState);
  };

  const handleSave = () => {
    if (!confidence) return;

    const initialState: NoteState =
      confidence === "confident" ? "strong" : "weak";

    // Simulate API call / save delay if needed, but for now direct
    onSave?.({
      content,
      importance,
      explanation,
      initialState,
    });

    // Show subtle success state then reset
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
      // Reset form
      setContent("");
      setImportance("");
      setExplanation("");
      setConfidence(null);
    }, 1500);
  };

  // Validation
  const explanationLength = explanation.length;
  const isExplanationValid = explanationLength >= 30;
  const isValid =
    content.trim().length > 0 &&
    importance.trim().length > 0 &&
    isExplanationValid &&
    confidence !== null;

  // Auto-resize textarea logic (simplified for React)
  const handleInput = (
    e: React.ChangeEvent<HTMLTextAreaElement>,
    setter: (val: string) => void,
  ) => {
    setter(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = e.target.scrollHeight + "px";
  };

  if (isSaved) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] animate-in fade-in duration-700">
        <div className="h-12 w-12 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center mb-4">
          <Check className="h-6 w-6 text-stone-400" />
        </div>
        <p className="font-serif text-xl text-stone-600 dark:text-stone-400">
          Thought committed.
        </p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "max-w-3xl mx-auto transition-all duration-500",
        isZen ? "py-12" : "py-0",
      )}
    >
      {/* Header / Tools */}
      <div className="flex justify-between items-center mb-12 opacity-0 hover:opacity-100 transition-opacity duration-300">
        <div className="flex gap-2">
          {/* Minimal Formatting Toolbar - Visual Only for this demo since we're using simple textareas */}
          <button
            className="p-2 text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 transition-colors"
            title="Bold"
          >
            <Bold className="h-4 w-4" />
          </button>
          <button
            className="p-2 text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 transition-colors"
            title="Italic"
          >
            <Italic className="h-4 w-4" />
          </button>
        </div>
        <button
          onClick={handleZenToggle}
          className="p-2 text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 transition-colors flex items-center gap-2 text-sm"
        >
          {isZen ? (
            <>
              <Minimize2 className="h-4 w-4" />
              <span className="hidden sm:inline">Exit Focus</span>
            </>
          ) : (
            <>
              <Maximize2 className="h-4 w-4" />
              <span className="hidden sm:inline">Focus Mode</span>
            </>
          )}
        </button>
      </div>

      <div className="space-y-16">
        {/* Section 1: Content */}
        <div className="group">
          <textarea
            value={content}
            onChange={(e) => handleInput(e, setContent)}
            placeholder="Write your thought..."
            className="w-full bg-transparent border-none p-0 text-xl sm:text-2xl font-serif text-stone-900 dark:text-stone-100 placeholder:text-stone-300 dark:placeholder:text-stone-700 focus:ring-0 resize-none min-h-[120px] leading-relaxed"
            spellCheck={false}
          />
        </div>

        {/* Section 2: Importance */}
        <div
          className={cn(
            "transition-opacity duration-500 delay-100",
            content ? "opacity-100" : "opacity-30 blur-sm pointer-events-none",
          )}
        >
          <label className="block font-serif text-lg text-indigo-950 dark:text-indigo-200 mb-4">
            Why does this matter to you?
          </label>
          <textarea
            value={importance}
            onChange={(e) => handleInput(e, setImportance)}
            placeholder="It changes how I view..."
            className="w-full bg-transparent border-none p-0 text-lg font-sans text-stone-700 dark:text-stone-300 placeholder:text-stone-300 dark:placeholder:text-stone-700 focus:ring-0 resize-none min-h-[80px] leading-relaxed"
          />
        </div>

        {/* Section 3: Explanation */}
        <div
          className={cn(
            "transition-opacity duration-500 delay-200",
            importance
              ? "opacity-100"
              : "opacity-30 blur-sm pointer-events-none",
          )}
        >
          <label className="block font-serif text-lg text-indigo-950 dark:text-indigo-200 mb-4">
            Explain this in simple words
          </label>
          <textarea
            value={explanation}
            onChange={(e) => handleInput(e, setExplanation)}
            placeholder="Imagine you are teaching a beginner..."
            className="w-full bg-transparent border-none p-0 text-lg font-sans text-stone-700 dark:text-stone-300 placeholder:text-stone-300 dark:placeholder:text-stone-700 focus:ring-0 resize-none min-h-[100px] leading-relaxed"
          />
          <div
            className={cn(
              "mt-2 text-xs transition-colors duration-300",
              isExplanationValid
                ? "text-stone-300 dark:text-stone-700"
                : "text-amber-600 dark:text-amber-500",
            )}
          >
            {explanationLength > 0 && !isExplanationValid && (
              <span>
                {30 - explanationLength} more characters needed to simplify
              </span>
            )}
            {isExplanationValid && (
              <span className="flex items-center gap-1">
                <Check className="h-3 w-3" /> Simply put
              </span>
            )}
          </div>
        </div>

        {/* Section 4: Honesty Check */}
        <div
          className={cn(
            "pt-8 border-t border-stone-100 dark:border-stone-800 transition-all duration-500 delay-300",
            isExplanationValid
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-4 pointer-events-none",
          )}
        >
          <p className="text-center font-serif text-stone-500 dark:text-stone-400 mb-6">
            How confident do you feel about this right now?
          </p>

          <div className="flex justify-center gap-4 mb-12">
            <button
              onClick={() => setConfidence("confident")}
              className={cn(
                "px-6 py-3 rounded-full border transition-all duration-200 font-sans text-sm",
                confidence === "confident"
                  ? "border-indigo-900 bg-indigo-900 text-white dark:border-indigo-100 dark:bg-indigo-100 dark:text-indigo-950 shadow-md"
                  : "border-stone-200 dark:border-stone-700 text-stone-500 dark:text-stone-400 hover:border-indigo-200 dark:hover:border-indigo-800",
              )}
            >
              Confident
            </button>
            <button
              onClick={() => setConfidence("unsure")}
              className={cn(
                "px-6 py-3 rounded-full border transition-all duration-200 font-sans text-sm",
                confidence === "unsure"
                  ? "border-stone-600 bg-stone-600 text-white dark:border-stone-400 dark:bg-stone-400 dark:text-stone-900 shadow-md"
                  : "border-stone-200 dark:border-stone-700 text-stone-500 dark:text-stone-400 hover:border-stone-400 dark:hover:border-stone-500",
              )}
            >
              Unsure
            </button>
          </div>

          <div className="flex justify-center">
            <button
              onClick={handleSave}
              disabled={!isValid}
              className={cn(
                "font-serif text-lg tracking-wide transition-all duration-300",
                isValid
                  ? "text-indigo-950 dark:text-indigo-100 underline decoration-1 underline-offset-8 hover:decoration-2 cursor-pointer"
                  : "text-stone-300 dark:text-stone-700 cursor-not-allowed",
              )}
            >
              Commit Note
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

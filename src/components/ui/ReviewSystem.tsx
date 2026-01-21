import React, { useState } from "react";
import { Check, HelpCircle, X } from "lucide-react";
import type { ReviewSystemProps, ReviewOutcome } from "@/types/review-system";
import { cn } from "@/lib/utils";

export function ReviewSystem({
  queue,
  onReviewSubmit,
  onSessionComplete,
}: ReviewSystemProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isExiting, setIsExiting] = useState(false);

  const currentNote = queue[currentIndex];
  const isComplete = !currentNote;

  const handleResponse = (outcome: ReviewOutcome) => {
    if (!currentNote) return;

    // Trigger exit animation
    setIsExiting(true);

    // Wait for animation to finish before switching data
    setTimeout(() => {
      onReviewSubmit?.(currentNote.id, outcome);
      setCurrentIndex((prev) => prev + 1);
      setIsExiting(false);

      // If that was the last one, trigger completion callback
      if (currentIndex === queue.length - 1) {
        onSessionComplete?.();
      }
    }, 400); // Match transition duration
  };

  if (isComplete) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] animate-in fade-in duration-700">
        <div className="h-16 w-16 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center mb-6">
          <Check className="h-8 w-8 text-stone-400" />
        </div>
        <h2 className="font-serif text-2xl text-stone-900 dark:text-stone-100 mb-2">
          Your understanding is up to date.
        </h2>
        <p className="font-sans text-stone-500 dark:text-stone-400">
          Nothing left to review right now.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-8 sm:py-16 px-4">
      {/* Progress Indicator (Subtle) */}
      <div className="flex justify-between items-center mb-8 text-xs font-medium tracking-widest text-stone-400 uppercase">
        <span>Review Queue</span>
        <span>
          {currentIndex + 1} / {queue.length}
        </span>
      </div>

      {/* Main Card Area */}
      <div
        key={currentNote.id}
        className={cn(
          "bg-white dark:bg-stone-900 rounded-xl shadow-sm border border-stone-200 dark:border-stone-800 p-8 sm:p-12 transition-all duration-500 ease-out",
          isExiting
            ? "opacity-0 translate-y-4 scale-95"
            : "opacity-100 translate-y-0 scale-100 animate-in fade-in slide-in-from-bottom-8 duration-500",
        )}
      >
        {/* Content */}
        <div className="space-y-12">
          {/* Main Note */}
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl leading-tight text-indigo-950 dark:text-indigo-100">
              {currentNote.content}
            </h1>
          </div>

          {/* Divider */}
          <div className="w-12 h-1 bg-amber-500/20 dark:bg-amber-500/40 rounded-full" />

          {/* Context Fields */}
          <div className="space-y-8">
            <div>
              <h3 className="font-serif text-sm text-stone-400 dark:text-stone-500 mb-2">
                Why it matters
              </h3>
              <p className="font-sans text-lg text-stone-700 dark:text-stone-300 leading-relaxed">
                {currentNote.importance}
              </p>
            </div>

            <div>
              <h3 className="font-serif text-sm text-stone-400 dark:text-stone-500 mb-2">
                Simple explanation
              </h3>
              <p className="font-sans text-lg text-stone-700 dark:text-stone-300 leading-relaxed">
                {currentNote.explanation}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Response Actions */}
      <div
        className={cn(
          "mt-12 flex flex-col sm:flex-row justify-center items-center gap-4 transition-all duration-500 delay-100",
          isExiting
            ? "opacity-0 translate-y-4"
            : "opacity-100 translate-y-0 animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-backwards",
        )}
      >
        {/* "No" - Forgotten */}
        <button
          onClick={() => handleResponse("forgotten")}
          className="w-full sm:w-auto px-6 py-4 rounded-lg text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200 transition-colors duration-200 font-medium text-sm flex items-center justify-center gap-2 group"
        >
          <X className="h-4 w-4 opacity-50 group-hover:opacity-100" />
          <span>I don't understand anymore</span>
        </button>

        {/* "Unsure" */}
        <button
          onClick={() => handleResponse("unsure")}
          className="w-full sm:w-auto px-6 py-4 rounded-lg border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:border-amber-500/50 hover:bg-amber-50 dark:hover:bg-amber-900/10 hover:text-amber-700 dark:hover:text-amber-200 transition-all duration-200 font-medium text-sm flex items-center justify-center gap-2"
        >
          <HelpCircle className="h-4 w-4" />
          <span>I'm unsure</span>
        </button>

        {/* "Yes" - Still Understood */}
        <button
          onClick={() => handleResponse("still-understood")}
          className="w-full sm:w-auto px-8 py-4 rounded-lg bg-indigo-950 dark:bg-indigo-100 text-white dark:text-indigo-950 hover:bg-indigo-900 dark:hover:bg-white hover:shadow-lg transition-all duration-200 font-medium text-sm flex items-center justify-center gap-2 shadow-sm transform active:scale-95"
        >
          <Check className="h-4 w-4" />
          <span>Yes, I still understand</span>
        </button>
      </div>
    </div>
  );
}

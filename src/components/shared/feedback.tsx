"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type FeedbackTone = "success" | "error";

export interface Feedback {
  /** Grows with every message: the same text twice is a new node, so it is announced twice. */
  readonly id: number;
  readonly tone: FeedbackTone;
  readonly text: string;
}

/** How long a confirmation stays; errors stay until the next attempt. */
const CONFIRMATION_MS = 3000;

/** The last result of an action, for a button that confirms what it did. */
export function useFeedback() {
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const attempts = useRef(0);

  useEffect(() => {
    if (feedback?.tone !== "success") return;
    const timer = setTimeout(() => setFeedback(null), CONFIRMATION_MS);
    return () => clearTimeout(timer);
  }, [feedback]);

  const report = useCallback((tone: FeedbackTone, text: string) => {
    attempts.current += 1;
    setFeedback({ id: attempts.current, tone, text });
  }, []);

  return { feedback, report };
}

/**
 * Polite live region for the feedback, always in the DOM so screen readers are listening before the first message.
 * Errors are also shown; confirmations only change the button, so they are read but not repeated on screen.
 */
export function FeedbackMessage({ feedback }: { feedback: Feedback | null }) {
  const visible = feedback?.tone === "error";
  return (
    <span
      role="status"
      className={
        visible ? "basis-full text-sm font-medium text-danger-ink" : "sr-only"
      }
    >
      {feedback ? <span key={feedback.id}>{feedback.text}</span> : null}
    </span>
  );
}

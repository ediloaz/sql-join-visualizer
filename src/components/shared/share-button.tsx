"use client";

import { Check, Share2 } from "lucide-react";
import type { ButtonProps } from "@/components/ui/button";
import { Button } from "@/components/ui/button";
import type { SharePayload } from "@/lib/share";
import { shareOrCopy } from "@/lib/share";
import { FeedbackMessage, useFeedback } from "./feedback";

export interface ShareButtonProps extends Omit<
  ButtonProps,
  "onClick" | "children"
> {
  /** What to share, or a function that builds it at click time (the URL usually depends on the page state). */
  data: SharePayload | (() => SharePayload);
  label?: string;
  /** Read when there was no share sheet and the link was copied instead. */
  copiedMessage?: string;
  /** Shown when neither sharing nor copying worked. */
  errorMessage?: string;
}

/**
 * The system share sheet where the browser has one; elsewhere it copies the link. Either way the outcome is announced.
 * The label is the same on the server and the client, so it does not change after hydration.
 */
export function ShareButton({
  data,
  label = "Compartir",
  copiedMessage = "Enlace copiado. Pegalo donde querás compartirlo.",
  errorMessage = "No pudimos compartirlo. Copiá la dirección de la página.",
  variant = "secondary",
  ...props
}: ShareButtonProps) {
  const { feedback, report } = useFeedback();

  const share = async () => {
    const outcome = await shareOrCopy(
      typeof data === "function" ? data() : data,
    );
    if (outcome === "copied") report("success", copiedMessage);
    else if (outcome === "failed") report("error", errorMessage);
  };

  return (
    <>
      <Button variant={variant} onClick={share} {...props}>
        {feedback?.tone === "success" ? (
          <Check aria-hidden />
        ) : (
          <Share2 aria-hidden />
        )}
        {label}
      </Button>
      <FeedbackMessage feedback={feedback} />
    </>
  );
}

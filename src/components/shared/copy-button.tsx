"use client";

import { Check, Copy } from "lucide-react";
import type { ButtonProps } from "@/components/ui/button";
import { Button } from "@/components/ui/button";
import { copyText } from "@/lib/clipboard";
import { FeedbackMessage, useFeedback } from "./feedback";

export interface CopyButtonProps extends Omit<
  ButtonProps,
  "onClick" | "children"
> {
  /** What to copy, or a function that builds it at click time. */
  text: string | (() => string);
  label?: string;
  /** Read after a successful copy, e.g. `Resultado copiado.` */
  copiedMessage?: string;
  /** Shown when the browser refuses to copy. */
  errorMessage?: string;
}

/** Copies to the clipboard and says so: the button shows a check and a live region announces the result. */
export function CopyButton({
  text,
  label = "Copiar",
  copiedMessage = "Copiado al portapapeles.",
  errorMessage = "No pudimos copiarlo. Seleccioná el texto y copialo a mano.",
  variant = "secondary",
  ...props
}: CopyButtonProps) {
  const { feedback, report } = useFeedback();
  const copied = feedback?.tone === "success";

  const copy = async () => {
    const value = typeof text === "function" ? text() : text;
    if (await copyText(value)) report("success", copiedMessage);
    else report("error", errorMessage);
  };

  return (
    <>
      <Button variant={variant} onClick={copy} {...props}>
        {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
        {label}
      </Button>
      <FeedbackMessage feedback={feedback} />
    </>
  );
}

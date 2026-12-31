/** Id of `<main>`, the target of the skip link. */
export const MAIN_CONTENT_ID = "contenido";

/** First focusable element: jumps over the header straight to the content. */
export function SkipLink({ label }: { label: string }) {
  return (
    <a
      href={`#${MAIN_CONTENT_ID}`}
      className="sr-only rounded-md bg-surface px-4 py-3 leading-5 font-semibold text-primary-ink shadow-md ring-1 ring-line focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
    >
      {label}
    </a>
  );
}

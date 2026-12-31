import { MessageCircle } from "lucide-react";
import { useId, useSyncExternalStore } from "react";
import { CopyButton } from "@/components/shared/copy-button";
import { ShareButton } from "@/components/shared/share-button";
import { buttonClasses } from "@/components/ui/button";
import type { Explanation } from "@/domain/join/explain";
import type { Lang } from "@/domain/join/fragment";
import type { Scenario } from "@/domain/join/scenario";
import type { Dictionary } from "@/i18n/en";
import { canUseWebShare, whatsappUrl } from "@/lib/share";
import { scenarioUrl } from "./scenario-url";

const ACTION = "px-4 text-sm";

/** Support for the share sheet never changes while the page is open. */
const subscribeToNothing = () => () => {};
/** The server cannot know: the button appears after hydration, where the browser has a share sheet. */
const getServerSnapshot = () => false;

/** The question of a shared link for what is selected, filled with the params of its explanation. */
export function shareQuestion(
  t: Dictionary["share"],
  explanation: Explanation,
): string {
  // Each branch narrows `params` to its kind; the dictionary has one question per kind.
  const question = t.questions[explanation.kind] as (
    params: Explanation["params"],
  ) => string;
  return question(explanation.params);
}

/** The whole message, as WhatsApp sends it: the question, an invitation and the link. */
export function shareMessage(
  t: Dictionary["share"],
  question: string,
  url: string,
): string {
  return `${question}\n\n${t.intro}\n${url}`;
}

/** WhatsApp, a copied link and the system share sheet (where there is one), all with the link of this scenario. */
export function ShareBar({
  t,
  siteName,
  lang,
  scenario,
  explanation,
}: {
  t: Dictionary["share"];
  siteName: string;
  lang: Lang;
  scenario: Scenario;
  explanation: Explanation;
}) {
  const titleId = useId();
  const canShare = useSyncExternalStore(
    subscribeToNothing,
    canUseWebShare,
    getServerSnapshot,
  );
  const url = scenarioUrl(lang, scenario);
  const question = shareQuestion(t, explanation);

  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-3 border-t border-line p-3 sm:p-4 md:flex-row md:items-center md:justify-between"
    >
      <div className="min-w-0 px-1">
        <h2 id={titleId} className="text-sm font-semibold text-ink">
          {t.title}
        </h2>
        <p className="mt-0.5 text-sm text-pretty text-ink-muted">{question}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2 md:shrink-0 md:justify-end">
        <a
          href={whatsappUrl(shareMessage(t, question, url))}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClasses({ variant: "secondary", className: ACTION })}
        >
          <MessageCircle aria-hidden />
          {t.whatsapp}
        </a>
        <CopyButton
          text={() => url}
          label={t.copyLink}
          copiedMessage={t.copied}
          errorMessage={t.copyFailed}
          className={ACTION}
        />
        {canShare ? (
          <ShareButton
            data={() => ({
              title: siteName,
              text: `${question}\n\n${t.intro}`,
              url,
            })}
            label={t.share}
            copiedMessage={t.copied}
            errorMessage={t.copyFailed}
            className={ACTION}
          />
        ) : null}
      </div>
    </section>
  );
}

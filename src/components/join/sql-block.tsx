import { useId } from "react";
import { CopyButton } from "@/components/shared/copy-button";
import { cx } from "@/components/ui/cx";
import { JOIN_KINDS, type JoinKind } from "@/domain/join/join-kinds";
import { buildSqlTokens, type SqlTokenType } from "@/domain/join/sql-tokens";
import type { Dictionary } from "@/i18n/en";

const TOKEN_CLASSES: Record<SqlTokenType, string> = {
  keyword: "font-semibold text-code-keyword",
  identifier: "text-ink",
  alias: "text-code-alias",
  operator: "text-code-muted",
  punctuation: "text-code-muted",
  whitespace: "",
};

/** The generated query, highlighted by token, with its JOIN keyword marked and a copy button. */
export function SqlBlock({
  t,
  join,
}: {
  t: Dictionary["sql"];
  join: JoinKind;
}) {
  const titleId = useId();
  const tokens = buildSqlTokens(join);
  const { keyword } = JOIN_KINDS[join];

  return (
    <section aria-labelledby={titleId} className="min-w-0">
      <div className="mb-2 flex items-center justify-between gap-3">
        <h2 id={titleId} className="px-1 text-sm font-semibold text-ink">
          {t.title}
        </h2>
        <CopyButton
          text={() => tokens.map(({ text }) => text).join("")}
          label={t.copy}
          copiedMessage={t.copied}
          errorMessage={t.copyFailed}
          className="px-4 text-sm"
        />
      </div>
      <pre className="overflow-x-auto rounded-lg bg-sunken px-4 py-3.5 font-mono text-[0.8125rem] leading-6 ring-1 ring-line ring-inset">
        <code>
          {tokens.map(({ type, text }, index) => {
            const isJoin = type === "keyword" && text === keyword;
            return (
              <span
                // Tokens are positional: the query is rebuilt whole on every change.
                key={isJoin ? `join-${join}` : index}
                className={cx(
                  TOKEN_CLASSES[type],
                  isJoin &&
                    "-mx-1 inline-block animate-row-in rounded-sm bg-surface px-1 shadow-xs ring-1 ring-primary-ink/40 ring-inset",
                )}
              >
                {text}
              </span>
            );
          })}
        </code>
      </pre>
    </section>
  );
}

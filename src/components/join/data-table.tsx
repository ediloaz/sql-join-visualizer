import type { ReactNode, Ref } from "react";
import { cx } from "@/components/ui/cx";
import type { RowState } from "./relations";

/** A compact monospaced table whose rows are separate, selectable strips. */
export function DataTable({
  labelledBy,
  columns,
  children,
}: {
  labelledBy: string;
  columns: readonly string[];
  children: ReactNode;
}) {
  return (
    <table
      aria-labelledby={labelledBy}
      className="w-full border-separate border-spacing-y-1 font-mono text-[0.8125rem] tabular-nums"
    >
      <thead>
        <tr>
          {columns.map((column) => (
            <th
              key={column}
              scope="col"
              className="px-3 pb-0.5 text-left text-xs font-medium text-ink-muted"
            >
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  );
}

const CELL = cx(
  "h-11 border-y bg-surface px-3 align-middle transition-[background-color,border-color,color,box-shadow] duration-(--motion-fast)",
  "first:rounded-l-md first:border-l last:rounded-r-md last:border-r",
  "group-hover:bg-sunken",
  "group-data-[state=related]:border-(--rel) group-data-[state=related]:bg-(--rel-soft)",
  "group-data-[state=selected]:border-(--rel) group-data-[state=selected]:bg-(--rel-soft) group-data-[state=selected]:first:shadow-[inset_3px_0_0_var(--rel)]",
  "group-data-[state=dimmed]:text-ink-muted",
);

export interface SelectableRowProps {
  /** Accessible name of the row's button; it contains the text of the cell the button wraps. */
  label: string;
  state: RowState;
  /** Relation hue of the row (`data-rel`). */
  hue: string;
  /** A NULL or a row without a match: dashed and neutral. */
  dashed?: boolean;
  selected: boolean;
  onSelect: () => void;
  cells: readonly ReactNode[];
  /** Index of the cell that holds the button. */
  buttonCell?: number;
  /** Plays the entry animation when the row appears. */
  enters?: boolean;
  rowRef?: Ref<HTMLTableRowElement>;
}

/**
 * A row selectable by click anywhere on it, or by Enter and Space on its button, which is what keyboard and screen
 * reader users reach. The button has no handler of its own: its click bubbles to the row, so each action runs once.
 */
export function SelectableRow({
  label,
  state,
  hue,
  dashed = false,
  selected,
  onSelect,
  cells,
  buttonCell = 0,
  enters = false,
  rowRef,
}: SelectableRowProps) {
  return (
    <tr
      ref={rowRef}
      data-state={state}
      data-rel={hue}
      onClick={onSelect}
      className={cx(
        "group cursor-pointer rounded-md outline-offset-1",
        "has-focus-visible:outline-2 has-focus-visible:outline-focus has-focus-visible:outline-solid",
        enters && "animate-row-in",
      )}
    >
      {cells.map((content, index) => (
        <td
          // Cells are positional: their order never changes.
          key={index}
          className={cx(
            CELL,
            dashed ? "border-dashed border-line-strong" : "border-line",
          )}
        >
          {index === buttonCell ? (
            <button
              type="button"
              aria-pressed={selected}
              aria-label={label}
              className="cursor-pointer text-left outline-none"
            >
              {content}
            </button>
          ) : (
            content
          )}
        </td>
      ))}
    </tr>
  );
}

/** The relation hue as a dot, beside a customer's name. */
export function Swatch() {
  return (
    <span
      aria-hidden
      className="size-2 shrink-0 rounded-full bg-(--rel) ring-2 ring-(--rel-soft)"
    />
  );
}

/** A customer's name on its hue, where there is no connector to show the relation. */
export function RelationChip({
  hue,
  children,
  className,
}: {
  hue: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      data-rel={hue}
      className={cx(
        "inline-flex h-6 items-center gap-1.5 rounded-pill bg-(--rel-soft) px-2 font-sans text-xs font-semibold text-(--rel-ink)",
        className,
      )}
    >
      <Swatch />
      {children}
    </span>
  );
}

/** SQL NULL, set apart from a value. */
export function NullValue({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex h-6 items-center rounded-sm border border-dashed border-line-strong px-1.5 text-xs font-semibold tracking-wide text-ink-muted">
      {children}
    </span>
  );
}

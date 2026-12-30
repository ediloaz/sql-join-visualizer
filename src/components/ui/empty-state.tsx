import type { LucideIcon } from "lucide-react";
import { CircleDashed, TriangleAlert } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "./cx";

export interface EmptyStateProps extends Omit<ComponentProps<"div">, "title"> {
  icon?: LucideIcon;
  title: ReactNode;
  description?: ReactNode;
  /** A way forward, such as a button. */
  action?: ReactNode;
}

function StateMessage({
  icon: Icon,
  iconClassName,
  title,
  description,
  action,
  className,
  ...props
}: EmptyStateProps & { icon: LucideIcon; iconClassName: string }) {
  return (
    <div
      className={cx(
        "flex flex-col items-center rounded-xl border border-dashed border-line px-6 py-10 text-center",
        className,
      )}
      {...props}
    >
      <span
        className={cx(
          "grid size-12 place-items-center rounded-pill",
          iconClassName,
        )}
      >
        <Icon aria-hidden className="size-6" />
      </span>
      <p className="mt-4 font-display text-lg font-semibold text-ink">
        {title}
      </p>
      {description ? (
        <p className="mt-1 max-w-sm text-sm text-ink-muted">{description}</p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

/** Placeholder for a zone with nothing to show yet, e.g. results before any input. */
export function EmptyState({ icon = CircleDashed, ...props }: EmptyStateProps) {
  return (
    <StateMessage
      icon={icon}
      iconClassName="bg-sunken text-ink-muted"
      {...props}
    />
  );
}

/** Something failed: says what happened and, through `action`, how to recover. Announced when it appears. */
export function ErrorState({
  icon = TriangleAlert,
  ...props
}: EmptyStateProps) {
  return (
    <StateMessage
      role="alert"
      icon={icon}
      iconClassName="bg-danger-soft text-danger-ink"
      {...props}
    />
  );
}

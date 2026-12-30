import type { LucideIcon } from "lucide-react";
import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "./cx";

export type AlertTone = "info" | "success" | "warning" | "danger";

const TONES: Record<AlertTone, { icon: LucideIcon; box: string; ink: string }> =
  {
    info: { icon: Info, box: "bg-primary-soft", ink: "text-primary-ink" },
    success: {
      icon: CircleCheck,
      box: "bg-success-soft",
      ink: "text-success-ink",
    },
    warning: {
      icon: TriangleAlert,
      box: "bg-warning-soft",
      ink: "text-warning-ink",
    },
    danger: {
      icon: CircleAlert,
      box: "bg-danger-soft",
      ink: "text-danger-ink",
    },
  };

export interface AlertProps extends Omit<ComponentProps<"div">, "title"> {
  tone?: AlertTone;
  title?: ReactNode;
}

/**
 * Inline message. It is not announced by itself: pass `role="alert"` for an error that appears after an action,
 * or `role="status"` for a quiet update.
 */
export function Alert({
  tone = "info",
  title,
  children,
  className,
  ...props
}: AlertProps) {
  const { icon: Icon, box, ink } = TONES[tone];

  return (
    <div
      className={cx("flex gap-3 rounded-lg px-4 py-3 text-sm", box, className)}
      {...props}
    >
      <Icon aria-hidden className={cx("mt-0.5 size-4.5 shrink-0", ink)} />
      <div className="min-w-0 text-ink">
        {title ? <p className={cx("font-semibold", ink)}>{title}</p> : null}
        {children ? (
          <div className={title ? "mt-0.5" : undefined}>{children}</div>
        ) : null}
      </div>
    </div>
  );
}

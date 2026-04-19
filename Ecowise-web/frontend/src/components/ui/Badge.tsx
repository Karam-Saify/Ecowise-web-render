import type { HTMLAttributes } from "react";
import { cn } from "../../lib/utils";

type BadgeVariant =
  | "government"
  | "organization"
  | "individual"
  | "open"
  | "review"
  | "accepted"
  | "completed"
  | "rejected"
  | "low"
  | "medium"
  | "high"
  | "critical"
  | "category";

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: BadgeVariant;
};

export function Badge({ className, variant = "category", children, ...props }: BadgeProps) {
  return (
    <span className={cn("ui-badge", `ui-badge--${variant}`, className)} {...props}>
      {children}
    </span>
  );
}

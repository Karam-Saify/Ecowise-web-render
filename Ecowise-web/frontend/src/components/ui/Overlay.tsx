import type { HTMLAttributes, ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";
import { cn } from "../../lib/utils";

type ToastVariant = "success" | "error" | "warning" | "info";

const TOAST_ICON = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info
};

export function Modal({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className="ui-modal-backdrop">
      <div className={cn("ui-modal", className)} role="dialog" aria-modal="true" {...props}>
        {children}
      </div>
    </div>
  );
}

export function Toast({
  className,
  title,
  description,
  variant = "info"
}: HTMLAttributes<HTMLDivElement> & {
  title: string;
  description?: string;
  variant?: ToastVariant;
}) {
  const Icon = TOAST_ICON[variant];

  return (
    <div className={cn("ui-toast", `ui-toast--${variant}`, className)} role="status" aria-live="polite">
      <Icon size={18} className="ui-toast__icon" />
      <div className="ui-toast__content">
        <div className="ui-toast__title">{title}</div>
        {description ? <div className="ui-toast__description">{description}</div> : null}
      </div>
    </div>
  );
}

export function Tooltip({
  className,
  children
}: HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
}) {
  return <div className={cn("ui-tooltip", className)}>{children}</div>;
}

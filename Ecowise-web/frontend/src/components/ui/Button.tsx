import type { ButtonHTMLAttributes, ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "../../lib/utils";

type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "dashboard"
  | "icon";

type ButtonSize = "sm" | "md" | "lg";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  asChild?: boolean;
  trailingIcon?: ReactNode;
};

export function Button({
  className,
  variant = "primary",
  size = "md",
  children,
  trailingIcon,
  ...props
}: ButtonProps) {
  const showArrow = variant === "primary" && trailingIcon === undefined;

  return (
    <button
      className={cn(
        "ui-btn",
        `ui-btn--${variant}`,
        `ui-btn--${size}`,
        className
      )}
      {...props}
    >
      <span className="ui-btn__label">{children}</span>
      {trailingIcon ? <span className="ui-btn__icon">{trailingIcon}</span> : null}
      {showArrow ? (
        <span className="ui-btn__icon ui-btn__icon--arrow" aria-hidden="true">
          <ArrowRight size={16} />
        </span>
      ) : null}
    </button>
  );
}

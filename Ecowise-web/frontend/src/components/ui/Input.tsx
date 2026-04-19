import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { Search } from "lucide-react";
import { cn } from "../../lib/utils";

type FieldVariant = "dark" | "light" | "search";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  variant?: FieldVariant;
};

export function Input({ className, variant = "light", ...props }: InputProps) {
  if (variant === "search") {
    return (
      <label className={cn("ui-search", className)}>
        <Search size={20} className="ui-search__icon" />
        <input className="ui-search__input" {...props} />
      </label>
    );
  }

  return <input className={cn("ui-input", `ui-input--${variant}`, className)} {...props} />;
}

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  variant?: Exclude<FieldVariant, "search">;
};

export function Textarea({ className, variant = "light", ...props }: TextareaProps) {
  return <textarea className={cn("ui-textarea", `ui-input--${variant}`, className)} {...props} />;
}

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  variant?: Exclude<FieldVariant, "search">;
};

export function Select({ className, variant = "light", children, ...props }: SelectProps) {
  return (
    <select className={cn("ui-select", `ui-input--${variant}`, className)} {...props}>
      {children}
    </select>
  );
}

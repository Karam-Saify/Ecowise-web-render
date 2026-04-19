import { cn } from "../../lib/utils";

export function ProgressBar({
  value,
  className
}: {
  value: number;
  className?: string;
}) {
  const safeValue = Math.max(0, Math.min(100, value));

  return (
    <div className={cn("ui-progress", className)} aria-valuemin={0} aria-valuemax={100} aria-valuenow={safeValue} role="progressbar">
      <div className="ui-progress__fill" style={{ width: `${safeValue}%` }} />
    </div>
  );
}

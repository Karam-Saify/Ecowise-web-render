import { cn } from "../../lib/utils";

type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

function initialsFromName(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function Avatar({
  name,
  size = "md",
  className
}: {
  name: string;
  size?: AvatarSize;
  className?: string;
}) {
  return (
    <div className={cn("ui-avatar", `ui-avatar--${size}`, className)} aria-label={name} title={name}>
      {initialsFromName(name)}
    </div>
  );
}

export function AvatarGroup({
  names,
  size = "sm",
  max = 5
}: {
  names: string[];
  size?: AvatarSize;
  max?: number;
}) {
  const visible = names.slice(0, max);
  const remaining = Math.max(0, names.length - visible.length);

  return (
    <div className="ui-avatar-group">
      {visible.map((name) => (
        <Avatar key={name} name={name} size={size} />
      ))}
      {remaining > 0 ? <div className={cn("ui-avatar", `ui-avatar--${size}`, "ui-avatar--count")}>+{remaining}</div> : null}
    </div>
  );
}

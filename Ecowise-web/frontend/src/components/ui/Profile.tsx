import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/utils";
import { Avatar, AvatarGroup } from "./Avatar";

export function ProfileCard({
  className,
  name,
  role,
  stats,
  actions,
  collaborators
}: HTMLAttributes<HTMLDivElement> & {
  name: string;
  role: ReactNode;
  stats?: Array<{ label: string; value: ReactNode }>;
  actions?: ReactNode;
  collaborators?: string[];
}) {
  return (
    <div className={cn("ui-profile-card", className)}>
      <Avatar name={name} size="xl" />
      <div className="ui-profile-card__name">{name}</div>
      <div className="ui-profile-card__role">{role}</div>
      {stats?.length ? (
        <div className="ui-profile-card__stats">
          {stats.map((stat) => (
            <div key={stat.label} className="ui-profile-card__stat">
              <span className="ui-profile-card__stat-value">{stat.value}</span>
              <span className="ui-profile-card__stat-label">{stat.label}</span>
            </div>
          ))}
        </div>
      ) : null}
      {collaborators?.length ? (
        <div className="ui-profile-card__team">
          <span className="ui-profile-card__team-label">Collaborators</span>
          <AvatarGroup names={collaborators} />
        </div>
      ) : null}
      {actions ? <div className="ui-profile-card__actions">{actions}</div> : null}
    </div>
  );
}

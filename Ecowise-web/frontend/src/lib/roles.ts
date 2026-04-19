export type RoleFlags = {
  government: boolean;
  organization: boolean;
  individual: boolean;
  admin: boolean;
};

export function getRoleFlags(roles: string[]): RoleFlags {
  const upper = new Set(roles.map((role) => String(role).toUpperCase()));
  return {
    government: upper.has("GOVERNMENT"),
    organization: upper.has("ORGANIZATION"),
    individual: upper.has("INDIVIDUAL"),
    admin: upper.has("ADMIN")
  };
}

export function getPrimaryRoleLabel(flags: RoleFlags): string {
  if (flags.government) return "Government";
  if (flags.organization) return "Organization";
  if (flags.individual) return "Individual";
  if (flags.admin) return "Admin";
  return "Workspace";
}

// This file governs all permissions available to team members.
// Each permission represents an individual capability that can
// be assigned to a team role.

export const permissions = {
  "team.read": {
    name: "View team",
    description: "View team information, members, and audit logs.",
    category: "Team",
  },
  "team.edit": {
    name: "Manage team",
    description:
      "Manage basic team settings, including name, description, and logo.",
    category: "Team",
  },
  "team.manage": {
    name: "Manage team members",
    description:
      "Invite, remove, and manage team members, roles, and permissions. Delete the team.",
    category: "Team",
  },

  "team.projects.read": {
    name: "View projects",
    description: "View projects, applications, deployments, and activity.",
    category: "Projects",
  },
  "team.projects.edit": {
    name: "Manage projects",
    description:
      "Create and modify existing projects, including their applications, deployments, environment variables, and configuration.",
    category: "Projects",
  },
  "team.projects.manage": {
    name: "Manage projects",
    description: "Create, delete, and manage project access and configuration.",
    category: "Projects",
  },

  "team.resources.read": {
    name: "View resources",
    description:
      "View server resources, including CPU, memory, disk usage, and resource information.",
    category: "Resources",
  },
  "team.resources.edit": {
    name: "Manage resources",
    description:
      "Manage server resources, configuration, and access to server consoles.",
    category: "Resources",
  },
  "team.resources.manage": {
    name: "Manage resource access",
    description:
      "Manage which team members can access and manage server resources.",
    category: "Resources",
  },
} as const

export type Permission = keyof typeof permissions

export const PERMISSION_TIERS = ["read", "edit", "manage"] as const
export type PermissionTier = (typeof PERMISSION_TIERS)[number]

function splitPermission(permission: string) {
  const lastDot = permission.lastIndexOf(".")
  if (lastDot === -1) return null
  return {
    prefix: permission.slice(0, lastDot),
    tier: permission.slice(lastDot + 1),
  }
}

/**
 * Highest tier permission for each resource prefix
 * (e.g. "team.manage", "team.projects.manage", "team.resources.manage").
 */
export const ownerPermissions: Permission[] = (() => {
  const highestByPrefix = new Map<
    string,
    { tierIdx: number; key: Permission }
  >()

  for (const key of Object.keys(permissions) as Permission[]) {
    const parsed = splitPermission(key)
    const tierIdx = parsed
      ? PERMISSION_TIERS.indexOf(parsed.tier as PermissionTier)
      : -1

    if (!parsed || tierIdx === -1) {
      highestByPrefix.set(key, { tierIdx: Number.MAX_SAFE_INTEGER, key })
      continue
    }

    const existing = highestByPrefix.get(parsed.prefix)
    if (!existing || tierIdx > existing.tierIdx) {
      highestByPrefix.set(parsed.prefix, { tierIdx, key })
    }
  }

  return Array.from(highestByPrefix.values(), (entry) => entry.key)
})()

/**
 * Checks whether `granted` satisfies `required`, respecting the tier order
 * `manage` > `edit` > `read` within the same permission prefix.
 *
 * This is the main authenticaton layer for the app, which ensures that
 * a member's role has access to a certain resource.
 */
export function hasPermission(
  granted: Iterable<string>,
  required: Permission
): boolean {
  const grantedSet = granted instanceof Set ? granted : new Set(granted)
  if (grantedSet.has(required)) return true

  const parsed = splitPermission(required)
  if (!parsed) return false

  const requiredIdx = PERMISSION_TIERS.indexOf(parsed.tier as PermissionTier)
  if (requiredIdx === -1) return false

  return PERMISSION_TIERS.slice(requiredIdx + 1).some((higherTier) =>
    grantedSet.has(`${parsed.prefix}.${higherTier}`)
  )
}

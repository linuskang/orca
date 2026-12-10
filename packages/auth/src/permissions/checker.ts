import type { Permission } from "./definitions"

/**
 * Checks whether a given set of permissions
 * includes a specific permission.
 */

export function hasPermission(
  permissions: ReadonlySet<Permission>,
  permission?: Permission
): boolean {
  if (!permission) {
    return true
  }

  return permissions.has("team.admin") || permissions.has(permission)
}

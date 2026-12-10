import {
  permissions,
  type Permission,
  type PermissionDefinition,
} from "./definitions"

/**
 * Resolves explicitly assigned permissions into their
 * complete set of effective permissions, including any
 * implied permissions. Unknown permissions are ignored.
 */

export function resolvePermissions(
  assigned: readonly string[]
): Set<Permission> {
  const resolved = new Set<Permission>()
  const pending = [...assigned]

  while (pending.length > 0) {
    const permission = pending.pop()!

    if (!(permission in permissions)) {
      continue
    }

    const validPermission = permission as Permission

    if (resolved.has(validPermission)) {
      continue
    }

    resolved.add(validPermission)

    const implied =
      (permissions[validPermission] as PermissionDefinition).implies ?? []

    pending.push(...implied)
  }

  return resolved
}

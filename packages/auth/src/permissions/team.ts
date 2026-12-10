import { prisma } from "@workspace/db"
import { resolvePermissions } from "./resolver"
import type { Permission } from "./definitions"

/**
 * Retrieves a team member's permissions based
 * on their role. Returns null if not part of
 * the team.
 */

export async function getTeamMemberPermissions(
  teamId: string,
  userId: string
): Promise<Set<Permission> | null> {
  const membership = await prisma.teamMember.findUnique({
    where: {
      teamId_userId: {
        teamId,
        userId,
      },
    },
    select: {
      role: {
        select: {
          permissions: {
            select: {
              permission: true,
            },
          },
        },
      },
    },
  })

  if (!membership) {
    return null
  }

  const assignedPerms = membership.role.permissions.map((p) => p.permission)

  return resolvePermissions(assignedPerms)
}

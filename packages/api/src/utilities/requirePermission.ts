import { hasPermission, type Permission } from "@workspace/auth/permissions"
import { getTeamMemberPermissions } from "@workspace/auth/permissions/server"

import { TRPCError } from "@trpc/server"

export async function requirePermission(
  teamId: string,
  userId: string,
  permission?: Permission
) {
  const permissions = await getTeamMemberPermissions(teamId, userId)

  if (!permissions || !hasPermission(permissions, permission)) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "You do not have sufficient permissions to perform this action.",
    })
  }
}

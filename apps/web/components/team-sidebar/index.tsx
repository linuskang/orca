"use client"

import * as React from "react"
import { useParams } from "next/navigation"
import { useQuery } from "@tanstack/react-query"
import { hasPermission, resolvePermissions } from "@workspace/auth/permissions"

import { useTRPC } from "@/trpc/client"
import { OrcaSidebar } from "@/components/sidebar"
import { getTeamNavigation } from "@/components/team-sidebar/navigation"
import type { Sidebar } from "@workspace/ui/components/sidebar"

export function TeamSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const params = useParams<{ id?: string }>()
  const teamId = params.id ?? ""
  const trpc = useTRPC()
  const { data: teams, isPending: teamsPending } = useQuery(
    trpc.user.listTeams.queryOptions()
  )

  const visibleNavigation = React.useMemo(() => {
    const currentTeam = teams?.find((team) => team.id === teamId)
    const assigned =
      currentTeam?.members[0]?.role.permissions.map((p) => p.permission) ?? []
    const effectivePermissions = resolvePermissions(assigned)

    return getTeamNavigation(teamId)
      .map((group) => ({
        ...group,
        items: group.items
          .filter(
            (item) =>
              !item.permission ||
              hasPermission(effectivePermissions, item.permission)
          )
          .map((item) =>
            item.items
              ? {
                  ...item,
                  items: item.items.filter(
                    (sub) =>
                      !sub.permission ||
                      hasPermission(effectivePermissions, sub.permission)
                  ),
                }
              : item
          )
          .filter((item) => !item.items || item.items.length > 0),
      }))
      .filter((group) => group.items.length > 0)
  }, [teams, teamId])

  return (
    <OrcaSidebar
      brandHref={teamId ? `/team/${teamId}` : "/"}
      groups={visibleNavigation}
      isPending={teamsPending}
      {...props}
    />
  )
}

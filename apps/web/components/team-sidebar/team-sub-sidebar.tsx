"use client"

import * as React from "react"
import { useParams } from "next/navigation"
import { useQuery } from "@tanstack/react-query"
import { Mail, Shield, Users } from "lucide-react"
import { hasPermission, type Permission } from "@workspace/auth/permissions"

import { useTRPC } from "@/trpc/client"
import {
  SubSidebar,
  type SubSidebarItem,
} from "@/components/sidebar/sub-sidebar"

type TeamSubNavItem = SubSidebarItem & {
  permission?: Permission
}

function getTeamSubNavigation(teamId: string): TeamSubNavItem[] {
  const base = `/team/${teamId}`

  return [
    {
      title: "Members",
      href: `${base}/members`,
      icon: Users,
      permission: "team.read",
    },
    {
      title: "Roles",
      href: `${base}/roles`,
      icon: Shield,
      permission: "team.manage",
    },
    {
      title: "Invites",
      href: `${base}/invites`,
      icon: Mail,
      permission: "team.manage",
    },
  ]
}

export function TeamSubSidebar() {
  const params = useParams<{ id?: string }>()
  const teamId = params.id ?? ""
  const trpc = useTRPC()

  const { data: teams, isPending } = useQuery(trpc.team.list.queryOptions())

  const visibleItems = React.useMemo(() => {
    const currentTeam = teams?.find((team) => team.id === teamId)
    const granted =
      currentTeam?.members[0]?.role.permissions.map((p) => p.permission) ?? []

    return getTeamSubNavigation(teamId).filter(
      (item) => !item.permission || hasPermission(granted, item.permission)
    )
  }, [teams, teamId])

  return (
    <SubSidebar title="Team" items={visibleItems} isPending={isPending} />
  )
}

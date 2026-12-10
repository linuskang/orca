"use client"

import * as React from "react"
import { useParams } from "next/navigation"
import { Mail, Shield, Users } from "lucide-react"

import {
  SubSidebar,
  type SubSidebarItem,
} from "@/components/sidebar/sub-sidebar"

function getTeamSubNavigation(teamId: string): SubSidebarItem[] {
  const base = `/team/${teamId}`

  return [
    {
      title: "Members",
      href: `${base}/members`,
      icon: Users,
    },
    {
      title: "Roles",
      href: `${base}/roles`,
      icon: Shield,
    },
    {
      title: "Invites",
      href: `${base}/invites`,
      icon: Mail,
    },
  ]
}

export function TeamSubSidebar() {
  const params = useParams<{ id?: string }>()
  const teamId = params.id ?? ""

  const items = React.useMemo(() => getTeamSubNavigation(teamId), [teamId])

  return <SubSidebar title="Team" items={items} />
}

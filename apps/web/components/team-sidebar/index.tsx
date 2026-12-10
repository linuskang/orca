"use client"

import * as React from "react"
import { useParams } from "next/navigation"

import { OrcaSidebar } from "@/components/sidebar"
import { getTeamNavigation } from "@/components/team-sidebar/navigation"
import type { Sidebar } from "@workspace/ui/components/sidebar"

export function TeamSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const params = useParams<{ id?: string }>()
  const teamId = params.id ?? ""

  const navigation = React.useMemo(() => getTeamNavigation(teamId), [teamId])

  return (
    <OrcaSidebar
      brandHref={teamId ? `/team/${teamId}` : "/"}
      groups={navigation}
      {...props}
    />
  )
}

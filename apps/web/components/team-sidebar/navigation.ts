import {
  Bell,
  Braces,
  Container,
  FolderKanban,
  GitBranch,
  KeyRound,
  LayoutDashboard,
  Plug,
  Server,
  Settings,
  Users,
} from "lucide-react"
import type { Permission } from "@workspace/auth/permissions"

import type { SidebarNavItem, SidebarNavSubItem } from "@/components/sidebar"

export type TeamNavSubItem = SidebarNavSubItem & {
  permission?: Permission
}

export type TeamNavItem =
  | (Extract<SidebarNavItem, { href: string }> & {
      permission?: Permission
    })
  | (Omit<Extract<SidebarNavItem, { items: SidebarNavSubItem[] }>, "items"> & {
      items: TeamNavSubItem[]
      permission?: Permission
    })

export type TeamNavGroup = {
  title: string
  items: TeamNavItem[]
}

export function getTeamNavigation(teamId: string): TeamNavGroup[] {
  const base = `/team/${teamId}`

  return [
    {
      title: "Workspace",
      items: [
        {
          title: "Dashboard",
          icon: LayoutDashboard,
          href: base,
          exact: true,
        },
        {
          title: "Projects",
          icon: FolderKanban,
          href: `${base}/projects`,
          permission: "team.projects.read",
        },
      ],
    },
    {
      title: "Infrastructure",
      items: [
        {
          title: "Servers",
          icon: Server,
          href: `${base}/servers`,
          permission: "team.resources.read",
        },
        {
          title: "Sources",
          icon: GitBranch,
          href: `${base}/sources`,
          permission: "team.projects.read",
        },
        {
          title: "Destinations",
          icon: Container,
          href: `${base}/destinations`,
          permission: "team.resources.read",
        },
        {
          title: "Connections",
          icon: Plug,
          href: `${base}/connections`,
          permission: "team.resources.read",
        },
        {
          title: "Shared Variables",
          icon: Braces,
          href: `${base}/shared-variables`,
          permission: "team.projects.edit",
        },
      ],
    },
    {
      title: "Management",
      items: [
        {
          title: "Team",
          icon: Users,
          permission: "team.read",
          items: [
            {
              title: "Members",
              href: `${base}/members`,
              permission: "team.read",
            },
            {
              title: "Invites",
              href: `${base}/invites`,
              permission: "team.manage",
            },
            {
              title: "Roles & Permissions",
              href: `${base}/roles`,
              permission: "team.manage",
            },
          ],
        },
        {
          title: "Notifications",
          icon: Bell,
          href: `${base}/notifications`,
          permission: "team.edit",
        },
        {
          title: "Keys",
          icon: KeyRound,
          href: `${base}/keys`,
          permission: "team.manage",
        },
        {
          title: "Settings",
          icon: Settings,
          href: `${base}/settings`,
          permission: "team.edit",
        },
      ],
    },
  ]
}

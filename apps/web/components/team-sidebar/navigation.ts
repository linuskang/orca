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
  title?: string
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
        },
        {
          title: "Sources",
          icon: GitBranch,
          href: `${base}/sources`,
        },
        {
          title: "Destinations",
          icon: Container,
          href: `${base}/destinations`,
        },
        {
          title: "Connections",
          icon: Plug,
          href: `${base}/connections`,
        },
        {
          title: "Shared Variables",
          icon: Braces,
          href: `${base}/shared-variables`,
        },
      ],
    },
    {
      title: "Management",
      items: [
        {
          title: "Team",
          icon: Users,
          items: [
            {
              title: "Members",
              href: `${base}/members`,
            },
            {
              title: "Invites",
              href: `${base}/invites`,
            },
            {
              title: "Roles & Permissions",
              href: `${base}/roles`,
            },
          ],
        },
        {
          title: "Notifications",
          icon: Bell,
          href: `${base}/notifications`,
        },
        {
          title: "Keys",
          icon: KeyRound,
          href: `${base}/keys`,
        },
        {
          title: "Settings",
          icon: Settings,
          href: `${base}/settings`,
          permission: "team.settings.manage",
        },
      ],
    },
  ]
}

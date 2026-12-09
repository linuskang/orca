import {
  Bell,
  Braces,
  Container,
  FolderKanban,
  GitBranch,
  KeyRound,
  LayoutDashboard,
  Mail,
  Plug,
  Server,
  Settings,
  Shield,
  Users,
  type LucideIcon,
} from "lucide-react"

export type NavSubItem = {
  title: string
  href: string
  icon?: LucideIcon
}

export type NavItem =
  | {
      title: string
      href: string
      icon: LucideIcon
      items?: never
    }
  | {
      title: string
      icon: LucideIcon
      items: NavSubItem[]
      href?: never
    }

export type NavGroup = {
  title: string
  items: NavItem[]
}

export const navigation: NavGroup[] = [
  {
    title: "Workspace",
    items: [
      {
        title: "Dashboard",
        icon: LayoutDashboard,
        href: "/dashboard",
      },
      {
        title: "Projects",
        icon: FolderKanban,
        href: "/projects",
      },
    ],
  },
  {
    title: "Infrastructure",
    items: [
      {
        title: "Servers",
        icon: Server,
        href: "/servers",
      },
      {
        title: "Sources",
        icon: GitBranch,
        href: "/sources",
      },
      {
        title: "Destinations",
        icon: Container,
        href: "/destinations",
      },
      {
        title: "Connections",
        icon: Plug,
        href: "/connections",
      },
      {
        title: "Shared Variables",
        icon: Braces,
        href: "/shared-variables",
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
            icon: Users,
            href: "/team/members",
          },
          {
            title: "Invitations",
            icon: Mail,
            href: "/team/invitations",
          },
          {
            title: "Roles & Permissions",
            icon: Shield,
            href: "/team/roles",
          },
          {
            title: "Team Settings",
            icon: Settings,
            href: "/team/settings",
          },
        ],
      },
      {
        title: "Notifications",
        icon: Bell,
        href: "/notifications",
      },
      {
        title: "Keys",
        icon: KeyRound,
        href: "/keys",
      },
      {
        title: "Settings",
        icon: Settings,
        href: "/settings",
      },
    ],
  },
]

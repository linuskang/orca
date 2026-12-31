import { NavigationItem } from "./navigationTypes"
import * as Icons from "lucide-react"

export const accountNavigation: NavigationItem[] = [
  {
    type: "category",
    items: [
      {
        type: "link",
        name: "Overview",
        icon: Icons.LayoutDashboard,
        href: "/",
      },
      {
        type: "link",
        name: "Activity",
        icon: Icons.Activity,
        href: "/activity",
      },
    ],
  },
  {
    type: "separator",
  },
  {
    type: "category",
    name: "Account",
    items: [
      {
        type: "link",
        name: "Access Tokens",
        icon: Icons.KeyRound,
        href: "/my/access-tokens",
      },
      {
        type: "link",
        name: "Notifications",
        icon: Icons.Bell,
        href: "/my/notifications",
      },
      {
        type: "link",
        name: "PWA App",
        icon: Icons.AppWindowMac,
        href: "/my/pwa",
      },
      {
        type: "link",
        name: "Settings",
        icon: Icons.Cog,
        href: "/my/settings",
      },
    ],
  },
]

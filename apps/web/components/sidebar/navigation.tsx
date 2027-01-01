import { NavigationItem } from "./navigationTypes"
import * as Icons from "lucide-react"

import { TeamSelector } from "./team-selector"
import { BackButton } from "./back-button"
import { SettingsProfileCard } from "./settings-profile-card"

export const accountNavigation: NavigationItem[] = [
  {
    type: "ui",
    element: <TeamSelector />,
  },
  {
    type: "separator",
  },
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

export const settingsNavigation: NavigationItem[] = [
  {
    type: "ui",
    element: <BackButton onClick={() => (window.location.href = "/")} />,
  },
  {
    type: "separator",
  },
  { type: "ui", element: <SettingsProfileCard /> },
  { type: "separator" },
  {
    type: "category",
    items: [
      {
        type: "link",
        name: "Profile",
        icon: Icons.User,
        href: "/my/settings",
      },
      {
        type: "link",
        name: "Authentication",
        icon: Icons.LockKeyholeIcon,
        href: "/my/settings/auth",
      },
      {
        type: "link",
        name: "Security Activity",
        icon: Icons.Logs,
        href: "/my/settings/security-activity",
      },
      {
        type: "link",
        name: "Advanced",
        icon: Icons.Cog,
        href: "/my/settings/advanced-settings",
      },
    ],
  },
]

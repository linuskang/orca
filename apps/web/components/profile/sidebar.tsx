"use client"

import * as React from "react"
import { CircleUser, LayoutGrid } from "lucide-react"

import { OrcaSidebar, type SidebarNavGroup } from "@/components/sidebar"
import type { Sidebar } from "@workspace/ui/components/sidebar"

const profileNavigation: SidebarNavGroup[] = [
  {
    items: [
      {
        title: "Overview",
        href: "/",
        icon: LayoutGrid,
        exact: true,
      },
      {
        title: "My Profile",
        href: "/profile",
        icon: CircleUser,
      },
    ],
  },
]

export function ProfileSidebar(props: React.ComponentProps<typeof Sidebar>) {
  return <OrcaSidebar groups={profileNavigation} {...props} />
}

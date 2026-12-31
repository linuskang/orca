import * as Icons from "lucide-react"
import * as React from "react"

type NavigationIcon = React.ComponentType<
  React.ComponentProps<typeof Icons.User>
>

interface NavigationLink {
  type: "link"
  name: string
  href: string
  icon: NavigationIcon
}

interface NavigationUIItem {
  type: "ui"
  element: React.ReactNode
}

interface NavigationSeparator {
  type: "separator"
}

interface NavigationCategory {
  type: "category"
  name?: string
  items: NavigationItem[]
}

export type NavigationItem =
  NavigationLink | NavigationUIItem | NavigationSeparator | NavigationCategory

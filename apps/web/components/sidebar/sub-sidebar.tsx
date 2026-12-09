"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import type { LucideIcon } from "lucide-react"

import { Skeleton } from "@workspace/ui/components/skeleton"
import { cn } from "@workspace/ui/lib/utils"

export type SubSidebarItem = {
  title: string
  href: string
  icon: LucideIcon
  exact?: boolean
  matchPaths?: string[]
}

export type SubSidebarProps = {
  title?: string
  items: SubSidebarItem[]
  isPending?: boolean
  skeletonCount?: number
  className?: string
}

export function SubSidebar({
  title,
  items,
  isPending = false,
  skeletonCount = 3,
  className,
}: SubSidebarProps) {
  const pathname = usePathname()

  return (
    <aside
      data-slot="sub-sidebar"
      className={cn(
        "w-full shrink-0 border-b border-sidebar-border bg-card md:sticky md:top-12 md:h-[calc(100svh-3rem)] md:w-52 md:border-r md:border-b-0",
        className
      )}
    >
      <div className="p-2">
        {title ? (
          <div className="hidden h-7 items-center px-2 text-[11px] font-medium text-muted-foreground md:flex">
            {title}
          </div>
        ) : null}

        <nav className="flex flex-row gap-1 overflow-x-auto md:flex-col md:gap-0.5">
          {isPending
            ? Array.from({ length: skeletonCount }).map((_, index) => (
                <Skeleton
                  key={index}
                  className="h-8 w-24 shrink-0 rounded-md md:w-full"
                />
              ))
            : items.map((item) => {
                const paths = item.matchPaths ?? [item.href]
                const isActive = item.exact
                  ? paths.some((p) => pathname === p)
                  : paths.some(
                      (p) => pathname === p || pathname.startsWith(`${p}/`)
                    )

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    data-active={isActive || undefined}
                    className={cn(
                      "flex h-8 shrink-0 items-center gap-2 rounded-md px-2 text-[13px] text-sidebar-foreground/75 transition-colors hover:bg-sidebar-accent/50 hover:text-sidebar-foreground [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground hover:[&_svg]:text-sidebar-foreground",
                      isActive &&
                        "bg-sidebar-accent font-medium text-sidebar-accent-foreground hover:bg-sidebar-accent [&_svg]:text-sidebar-accent-foreground"
                    )}
                  >
                    <item.icon />
                    <span>{item.title}</span>
                  </Link>
                )
              })}
        </nav>
      </div>
    </aside>
  )
}

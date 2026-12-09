"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import type { LucideIcon } from "lucide-react"

import { authClient } from "@/lib/auth-client"
import { SidebarFooterMenu } from "@/components/sidebar/footer"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarTrigger,
} from "@workspace/ui/components/sidebar"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { cn } from "@workspace/ui/lib/utils"

export type SidebarNavItem = {
  title: string
  href: string
  icon: LucideIcon
  exact?: boolean
  matchPaths?: string[]
}

export type SidebarNavGroup = {
  title?: string
  items: SidebarNavItem[]
}

export type OrcaSidebarProps = React.ComponentProps<typeof Sidebar> & {
  groups: SidebarNavGroup[]
  brandHref?: string
  isPending?: boolean
  skeletonCount?: number
}

export function OrcaSidebar({
  groups,
  brandHref = "/",
  isPending = false,
  skeletonCount = 4,
  collapsible = "icon",
  ...props
}: OrcaSidebarProps) {
  const pathname = usePathname()
  const { data: session, isPending: sessionPending } = authClient.useSession()
  const hasGroupLabels = groups.some((group) => Boolean(group.title))

  return (
    <Sidebar collapsible={collapsible} {...props}>
      <SidebarHeader>
        <div className="flex items-baseline gap-1 p-2 pt-1 group-data-[collapsible=icon]:hidden">
          <h1 className="text-md font-semibold tracking-tight transition-colors hover:text-primary/80">
            <Link href={brandHref}>Orca</Link>
          </h1>

          <span className="text-[11px] font-medium tracking-tight text-muted-foreground hover:text-primary">
            <Link href="https://linus.my/orca" target="_blank" rel="noreferrer">
              v{process.env.NEXT_PUBLIC_APP_VERSION}
            </Link>
          </span>
        </div>
        <Link
          href={brandHref}
          className="hidden size-8 overflow-hidden rounded-md transition-opacity group-data-[collapsible=icon]:block hover:opacity-80"
        >
          <Image
            src="/orca.svg"
            alt="Orca"
            width={32}
            height={32}
            className="size-8"
          />
        </Link>
      </SidebarHeader>

      <SidebarContent
        className={cn(
          "gap-1 pt-0 pb-1 group-data-[collapsible=icon]:mt-0 group-data-[collapsible=icon]:gap-0.5 group-data-[collapsible=icon]:py-1",
          hasGroupLabels && "-mt-2"
        )}
      >
        {isPending ? (
          <div className="space-y-2 px-2 py-2">
            {Array.from({ length: skeletonCount }).map((_, index) => (
              <Skeleton key={index} className="h-7 w-full rounded-md" />
            ))}
          </div>
        ) : (
          groups.map((group, groupIndex) => (
            <SidebarGroup
              key={group.title ?? groupIndex}
              className="py-1 group-data-[collapsible=icon]:py-0 first:pt-0"
            >
              {group.title ? (
                <SidebarGroupLabel className="h-7 px-2 text-[11px] font-medium text-muted-foreground group-data-[collapsible=icon]:pointer-events-none group-data-[collapsible=icon]:-mt-7">
                  {group.title}
                </SidebarGroupLabel>
              ) : null}
              <SidebarGroupContent>
                <SidebarMenu className="gap-0.5">
                  {group.items.map((item) => {
                    const paths = item.matchPaths ?? [item.href]
                    const isActive = item.exact
                      ? paths.some((p) => pathname === p)
                      : paths.some(
                          (p) =>
                            pathname === p || pathname.startsWith(`${p}/`)
                        )

                    return (
                      <SidebarMenuItem key={item.href}>
                        <SidebarMenuButton
                          render={<Link href={item.href} />}
                          isActive={isActive}
                          tooltip={item.title}
                          className="h-8 text-[13px] text-sidebar-foreground/75 transition-colors group-data-[collapsible=icon]:justify-center hover:text-sidebar-foreground data-active:bg-sidebar-accent data-active:font-medium data-active:text-sidebar-accent-foreground [&_svg]:text-muted-foreground hover:[&_svg]:text-sidebar-foreground data-active:[&_svg]:text-sidebar-accent-foreground"
                        >
                          <item.icon />
                          <span className="group-data-[collapsible=icon]:hidden">
                            {item.title}
                          </span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    )
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))
        )}
      </SidebarContent>

      <SidebarFooter>
        <div className="flex items-center gap-1 group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:gap-2">
          <div className="min-w-0 flex-1 group-data-[collapsible=icon]:w-full">
            {sessionPending ? (
              <div className="flex h-7 items-center gap-2 px-1.5 group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:size-6 group-data-[collapsible=icon]:p-0">
                <Skeleton className="size-5 shrink-0 rounded-md group-data-[collapsible=icon]:size-6" />
                <Skeleton className="h-3.5 flex-1 group-data-[collapsible=icon]:hidden" />
              </div>
            ) : session?.user ? (
              <SidebarFooterMenu
                user={{
                  name: session.user.name,
                  email: session.user.email,
                  image: session.user.image ?? undefined,
                }}
              />
            ) : null}
          </div>
          <SidebarTrigger className="size-7 shrink-0 text-muted-foreground group-data-[collapsible=icon]:size-6 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground" />
        </div>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}

export { InsetHeader } from "@/components/sidebar/inset-header"
export {
  SubSidebar,
  type SubSidebarItem,
  type SubSidebarProps,
} from "@/components/sidebar/sub-sidebar"
export {
  AppBreadcrumb,
  BreadcrumbProvider,
  PageBreadcrumb,
  type BreadcrumbEntry,
} from "@/components/sidebar/breadcrumb"

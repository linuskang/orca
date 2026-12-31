"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useQuery } from "@tanstack/react-query"
import * as Icons from "lucide-react"

import { useTRPC } from "@/trpc/client"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@workspace/ui/components/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { useSidebar } from "@workspace/ui/components/sidebar"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { cn } from "@workspace/ui/lib/utils"

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

export function TeamSelector() {
  const { state } = useSidebar()
  const isCollapsed = state === "collapsed"
  const pathname = usePathname()
  const trpc = useTRPC()

  const { data: teams = [], isPending } = useQuery(
    trpc.user.listTeams.queryOptions()
  )

  const activeTeamId = pathname.match(/^\/team\/([^/]+)/)?.[1]
  const activeTeam = teams.find((team) => team.id === activeTeamId) ?? null

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            className={cn(
              "flex h-10 w-full items-center gap-2.5 rounded-full border border-dropdown-border bg-dropdown px-3.5 text-sm shadow-[0_1px_2px_rgb(0_0_0/0.35)] transition-[border-color,box-shadow] outline-none hover:border-foreground/10 hover:shadow-[0_4px_12px_rgb(0_0_0/0.55)] focus-visible:ring-2 focus-visible:ring-sidebar-ring",
              "group-data-[collapsible=icon]:h-auto group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-1.5 group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:py-2"
            )}
          >
            {activeTeam ? (
              <Avatar className="size-5 shrink-0">
                <AvatarImage
                  src={activeTeam.image ?? undefined}
                  alt={activeTeam.name}
                />
                <AvatarFallback className="text-[10px]">
                  {getInitials(activeTeam.name)}
                </AvatarFallback>
              </Avatar>
            ) : (
              <Icons.Folder className="size-4 shrink-0 text-muted-foreground" />
            )}
            <span
              className={cn(
                "truncate font-medium group-data-[collapsible=icon]:hidden",
                activeTeam ? "text-sidebar-foreground" : "text-foreground"
              )}
            >
              {activeTeam ? activeTeam.name : "Select team"}
            </span>
            <Icons.ChevronDown className="ml-auto size-4 shrink-0 text-muted-foreground group-data-[collapsible=icon]:hidden" />
            <Icons.ChevronsUpDown className="hidden size-3.5 shrink-0 text-muted-foreground group-data-[collapsible=icon]:block" />
          </button>
        }
      />
      <DropdownMenuContent
        side={isCollapsed ? "right" : "bottom"}
        align="start"
        sideOffset={6}
        className="min-w-52"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel>Your teams</DropdownMenuLabel>
          {isPending ? (
            <div className="flex flex-col gap-1.5 px-1.5 py-1">
              <div className="flex items-center gap-2">
                <Skeleton className="size-5 shrink-0 rounded-full" />
                <Skeleton className="h-3.5 w-28" />
              </div>
              <div className="flex items-center gap-2">
                <Skeleton className="size-5 shrink-0 rounded-full" />
                <Skeleton className="h-3.5 w-24" />
              </div>
            </div>
          ) : teams.length === 0 ? (
            <div className="px-2 py-1.5 text-xs text-muted-foreground">
              You haven&apos;t joined any teams yet. Create a new team to get
              started.
            </div>
          ) : (
            teams.map((team) => (
              <DropdownMenuItem
                key={team.id}
                render={<Link href={`/team/${team.id}`} />}
              >
                <Avatar className="size-5 shrink-0">
                  <AvatarImage src={team.image ?? undefined} alt={team.name} />
                  <AvatarFallback className="text-[10px]">
                    {getInitials(team.name)}
                  </AvatarFallback>
                </Avatar>
                <span className="truncate">{team.name}</span>
                {activeTeam?.id === team.id && (
                  <Icons.Check className="ml-auto size-4" />
                )}
              </DropdownMenuItem>
            ))
          )}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<Link href="/new-team" />}>
          <Icons.Plus className="text-muted-foreground" />
          <span>Create a new team</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

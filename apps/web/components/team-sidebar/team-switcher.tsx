"use client"

import * as React from "react"
import Link from "next/link"
import { useParams, usePathname, useRouter } from "next/navigation"
import { useQuery } from "@tanstack/react-query"
import { Check, ChevronDown, ChevronUp, Plus } from "lucide-react"

import { useTRPC } from "@/trpc/client"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@workspace/ui/components/avatar"
import { Button } from "@workspace/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { Skeleton } from "@workspace/ui/components/skeleton"

function getInitial(name: string) {
  const trimmed = name.trim()
  return trimmed ? trimmed[0]!.toUpperCase() : "T"
}

export function TeamSwitcher() {
  const router = useRouter()
  const params = useParams<{ id?: string }>()
  const pathname = usePathname()
  const trpc = useTRPC()

  const { data: teams = [], isPending } = useQuery(
    trpc.user.listTeams.queryOptions()
  )

  const [open, setOpen] = React.useState(false)
  const activeTeam =
    teams.find((team) => team.id === params.id) ?? teams[0] ?? null

  const getTeamHref = (nextTeamId: string) => {
    if (params.id) {
      const currentPrefix = `/team/${params.id}`
      if (
        pathname === currentPrefix ||
        pathname.startsWith(`${currentPrefix}/`)
      ) {
        return `/team/${nextTeamId}${pathname.slice(currentPrefix.length)}`
      }
    }
    return `/team/${nextTeamId}`
  }

  if (isPending) {
    return (
      <div className="flex h-7 items-center gap-2 px-2">
        <Skeleton className="size-5 rounded-sm" />
        <Skeleton className="h-3 w-20" />
      </div>
    )
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="sm"
            className="h-7 gap-2 rounded-md px-2 hover:bg-muted/60 data-popup-open:bg-muted/60"
          />
        }
      >
        <Avatar className="size-5 shrink-0 rounded-sm after:rounded-sm">
          <AvatarImage
            src={activeTeam?.image ?? undefined}
            alt={activeTeam?.name ?? "Team"}
            className="rounded-sm"
          />
          <AvatarFallback className="rounded-sm text-[11px] font-semibold text-foreground/80">
            {getInitial(activeTeam?.name ?? "T")}
          </AvatarFallback>
        </Avatar>
        <span className="truncate text-[13px] font-medium tracking-tight text-foreground/75 transition-colors group-hover/button:text-foreground">
          {activeTeam?.name ?? "Select team"}
        </span>
        {open ? (
          <ChevronUp className="size-3 text-muted-foreground" />
        ) : (
          <ChevronDown className="size-3 text-muted-foreground" />
        )}
      </DropdownMenuTrigger>

      <DropdownMenuContent
        className="min-w-48 rounded-lg"
        side="bottom"
        align="start"
        sideOffset={6}
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel>Teams</DropdownMenuLabel>
          {teams.map((team) => {
            const isActive = team.id === activeTeam?.id
            return (
              <DropdownMenuItem
                key={team.id}
                className="gap-2"
                onClick={() => router.push(getTeamHref(team.id))}
              >
                <Avatar className="size-5 shrink-0 rounded-sm after:rounded-sm">
                  <AvatarImage
                    src={team.image ?? undefined}
                    alt={team.name}
                    className="rounded-sm"
                  />
                  <AvatarFallback className="rounded-sm text-[11px] font-semibold text-foreground">
                    {getInitial(team.name)}
                  </AvatarFallback>
                </Avatar>
                <span className="truncate">{team.name}</span>
                {isActive && (
                  <Check className="ml-auto size-3.5 text-foreground" />
                )}
              </DropdownMenuItem>
            )
          })}
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuItem render={<Link href="/new-team" />}>
            <Plus className="text-muted-foreground" />
            Create Team
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

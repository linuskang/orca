"use client"

import * as React from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useQuery } from "@tanstack/react-query"
import { Check, ChevronDown, ChevronUp, Plus } from "lucide-react"

import { useTRPC } from "@/trpc/client"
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
  const trpc = useTRPC()

  const { data: teams = [], isPending } = useQuery(
    trpc.user.listTeams.queryOptions()
  )

  const [open, setOpen] = React.useState(false)
  const activeTeam =
    teams.find((team) => team.id === params.id) ?? teams[0] ?? null

  if (isPending) {
    return (
      <div className="flex h-7 items-center gap-1.5 px-1.5">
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
            className="h-7 gap-1.5 rounded-md px-1.5 hover:bg-muted/60 data-popup-open:bg-muted/60"
          />
        }
      >
        <div className="flex size-5 shrink-0 items-center justify-center rounded-sm bg-muted text-[11px] font-semibold text-foreground/80">
          {getInitial(activeTeam?.name ?? "T")}
        </div>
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
                onClick={() => router.push(`/team/${team.id}`)}
              >
                <div className="flex size-5 shrink-0 items-center justify-center rounded-sm bg-muted text-[11px] font-semibold text-foreground">
                  {getInitial(team.name)}
                </div>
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

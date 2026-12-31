"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useQuery } from "@tanstack/react-query"
import { toast } from "sonner"
import {
  ArrowUpRightIcon,
  EllipsisVertical,
  FolderOpen,
  Plus,
  Settings,
  BookUser,
  Users,
} from "lucide-react"

import { useTRPC } from "@/trpc/client"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@workspace/ui/components/avatar"
import { Button } from "@workspace/ui/components/button"
import { Card } from "@workspace/ui/components/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@workspace/ui/components/empty"
import { Skeleton } from "@workspace/ui/components/skeleton"

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

export default function Page() {
  const router = useRouter()
  const trpc = useTRPC()

  const {
    data: teams = [],
    isPending,
    isError,
    error,
  } = useQuery(trpc.user.listTeams.queryOptions())

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight text-primary">
          Your Teams
        </h1>
        <Button
          size="lg"
          variant="rounded"
          className="rounded-full"
          onClick={() => router.push("/new-team")}
        >
          <Plus />
          New team
        </Button>
      </div>

      {isPending ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card
              key={i}
              className="flex flex-col items-center justify-center px-6 py-8 text-center"
            >
              <Skeleton className="size-14 rounded-2xl" />
              <Skeleton className="mt-3.5 h-4 w-28" />
              <Skeleton className="mt-2 h-3 w-36" />
            </Card>
          ))}
        </div>
      ) : isError ? (
        <p className="text-sm text-destructive">{error.message}</p>
      ) : teams.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FolderOpen />
            </EmptyMedia>
            <EmptyTitle>No teams yet</EmptyTitle>
            <EmptyDescription>Create a team to get started.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="flex-row justify-center gap-2">
            <Button variant="rounded" onClick={() => router.push("/new-team")}>
              <Plus />
              New team
            </Button>
          </EmptyContent>
          <Button
            variant="link"
            className="text-muted-foreground"
            size="sm"
            nativeButton={false}
            render={
              <a
                href="https://orcadocs.linuskang.au"
                target="_blank"
                rel="noreferrer"
              >
                Learn more <ArrowUpRightIcon />
              </a>
            }
          />
        </Empty>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {teams.map((team) => (
            <div key={team.id} className="group relative h-full">
              <Link
                href={`/team/${team.id}`}
                className="block h-full rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Card className="flex h-full flex-col items-center justify-center px-6 py-10 text-center group-hover:bg-secondary/40">
                  <Avatar className="size-22 shrink-0 rounded-2xl!">
                    <AvatarImage
                      src={team.image ?? undefined}
                      alt={team.name}
                      className="rounded-2xl"
                    />
                    <AvatarFallback className="rounded-2xl text-lg font-semibold">
                      {getInitials(team.name)}
                    </AvatarFallback>
                  </Avatar>

                  <h2 className="max-w-full truncate text-sm font-semibold text-primary">
                    {team.name}
                  </h2>

                  {team.description && (
                    <p className="line-clamp-2 max-w-full text-xs text-muted-foreground">
                      {team.description}
                    </p>
                  )}
                </Card>
              </Link>

              <div className="absolute top-3 right-3 z-10">
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon-lg"
                        className="rounded-full text-muted-foreground hover:text-foreground"
                        aria-label={`${team.name} options`}
                      >
                        <EllipsisVertical className="size-4" />
                      </Button>
                    }
                  />
                  <DropdownMenuContent align="end" className="w-40">
                    <DropdownMenuItem
                      render={<Link href={`/team/${team.id}`} />}
                    >
                      <Users className="text-muted-foreground" />
                      <span>View team</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => {
                        navigator.clipboard
                          .writeText(team.id)
                          .then(() => toast.success("Team ID copied"))
                          .catch(() => toast.error("Failed to copy team ID"))
                      }}
                    >
                      <BookUser className="text-muted-foreground" />
                      <span>Copy team ID</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      render={<Link href={`/team/${team.id}/settings`} />}
                    >
                      <Settings className="text-muted-foreground" />
                      <span>Settings</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

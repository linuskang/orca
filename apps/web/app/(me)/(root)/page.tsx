"use client"

import { Button } from "@workspace/ui/components/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@workspace/ui/components/empty"
import { FolderOpen, ArrowUpRightIcon } from "lucide-react"
import { Card } from "@workspace/ui/components/card"
import { Skeleton } from "@workspace/ui/components/skeleton"
import {
  Avatar,
  AvatarImage,
  AvatarFallback,
} from "@workspace/ui/components/avatar"

import Link from "next/link"
import { useRouter } from "next/navigation"

import { useTRPC } from "@/trpc/client"
import { useQuery } from "@tanstack/react-query"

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
    <div className="mx-auto w-full max-w-3xl px-6 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-primary">Your Teams</h1>
        <Button
          variant="default"
          size="sm"
          onClick={() => router.push("/new-team")}
        >
          Create a new team
        </Button>
      </div>

      {isPending ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
        </div>
      ) : isError ? (
        <p className="text-sm text-destructive">{error.message}</p>
      ) : teams.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FolderOpen />
            </EmptyMedia>
            <EmptyTitle>No Teams Yet</EmptyTitle>
            <EmptyDescription>
              You haven&apos;t joined any teams yet. Get started by creating
              your first team.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="flex-row justify-center gap-2">
            <Button onClick={() => router.push("/new-team")}>
              Create Team
            </Button>
          </EmptyContent>
          <Button
            variant="link"
            className="text-muted-foreground"
            size="sm"
            nativeButton={false}
            render={
              <a href="https://orcadocs.linuskang.au" target="_blank">
                Learn More <ArrowUpRightIcon />
              </a>
            }
          />
        </Empty>
      ) : (
        <div className="grid grid-cols-1 space-y-4 sm:grid-cols-2 sm:gap-4 sm:space-y-0 lg:grid-cols-2">
          {teams.map((team) => (
            <div key={team.id}>
              <Link href={`/team/${team.id}`}>
                <Card className="flex flex-col p-4 transition hover:bg-card/80">
                  <div className="flex items-center gap-3">
                    <Avatar className="size-12 shrink-0">
                      <AvatarImage src={team.image ?? undefined} />
                      <AvatarFallback>
                        {team.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex min-w-0 flex-col gap-1">
                      <h1 className="text-sm font-medium text-primary">
                        {team.name}
                      </h1>
                      <p className="text-xs text-muted-foreground">
                        {team.description}
                      </p>
                    </div>
                  </div>
                  <div className="mt-5 mr-auto flex items-center gap-2">
                    <p className="text-xs text-muted-foreground">
                      {team._count.members}{" "}
                      {team._count.members === 1 ? "member" : "members"}
                    </p>

                    <span className="size-0.5 rounded-full bg-muted" />

                    <p className="text-xs text-muted-foreground">
                      {team.members[0]?.role.name}
                    </p>
                  </div>
                </Card>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

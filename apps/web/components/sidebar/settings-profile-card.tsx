"use client"

import {
  Avatar,
  AvatarImage,
  AvatarFallback,
} from "@workspace/ui/components/avatar"
import { authClient } from "@/lib/auth-client"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { useRouter } from "next/navigation"

export function SettingsProfileCard() {
  const { data: session } = authClient.useSession()
  const router = useRouter()

  if (!session) {
    return <Skeleton className="h-12 w-full rounded-lg" />
  }

  return (
    <div
      className="flex w-full cursor-pointer flex-col gap-2 rounded-lg px-1 hover:bg-sidebar-accent"
      onClick={() => router.push("/my/settings")}
    >
      <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
        <Avatar className="size-9">
          <AvatarImage
            src={session.user.image || ""}
            alt={`${session.user.name}'s Avatar`}
          />
          <AvatarFallback>
            {session.user.name.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="grid flex-1 text-left text-sm">
          <span className="truncate font-medium text-primary">
            {session.user.name}
          </span>
          <span className="truncate text-xs text-muted-foreground">
            User settings
          </span>
        </div>
      </div>
    </div>
  )
}

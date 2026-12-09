"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { authClient } from "@/lib/auth-client"
import { NotificationsSection } from "@/components/profile/notifications-section"
import { PasskeysSection } from "@/components/profile/passkeys-section"
import { PasswordSection } from "@/components/profile/password-section"
import { ProfileDetailsSection } from "@/components/profile/profile-details-section"
import { TwoFactorSection } from "@/components/profile/two-factor-section"
import { Skeleton } from "@workspace/ui/components/skeleton"

export default function ProfilePage() {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()

  React.useEffect(() => {
    if (!isPending && !session) {
      router.replace("/auth/login")
    }
  }, [isPending, session, router])

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-8">
      {isPending ? (
        <div className="space-y-6">
          <Skeleton className="h-52 w-full rounded-xl" />
          <Skeleton className="h-44 w-full rounded-xl" />
          <Skeleton className="h-36 w-full rounded-xl" />
          <Skeleton className="h-36 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
        </div>
      ) : session ? (
        <div className="space-y-6">
          <ProfileDetailsSection user={session.user} />
          <PasswordSection />
          <TwoFactorSection
            enabled={Boolean(session.user.twoFactorEnabled)}
            email={session.user.email}
          />
          <PasskeysSection />
          <NotificationsSection
            emailNotifications={session.user.emailNotifications ?? true}
          />
        </div>
      ) : null}
    </div>
  )
}

"use client"

import { useParams } from "next/navigation"
import { PageBreadcrumb } from "@/components/sidebar/breadcrumb"
import { AccessDenied } from "@/components/access-denied"
import { Card, CardHeader, CardContent } from "@workspace/ui/components/card"

export default function TeamInvitesPage() {
  const params = useParams<{ id: string }>()

  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-8">
      <PageBreadcrumb
        items={[
          { label: "Team", href: `/team/${params.id}/members` },
          { label: "Invites" },
        ]}
      />
      <p>invites</p>
    </div>
  )
}

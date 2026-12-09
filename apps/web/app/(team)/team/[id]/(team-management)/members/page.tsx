"use client"

import { useParams } from "next/navigation"
import { MoreHorizontal, UserPlus } from "lucide-react"

import { getInitial } from "@/lib/client-utils"
import { PageBreadcrumb } from "@/components/sidebar/breadcrumb"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@workspace/ui/components/avatar"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table"

const PLACEHOLDER_MEMBERS = [
  {
    id: "1",
    name: "Linus Kang",
    email: "linus@orca.dev",
    role: "Owner",
    joinedAt: "Dec 1, 2026",
    image: undefined,
  },
  {
    id: "2",
    name: "Sarah Chen",
    email: "sarah@orca.dev",
    role: "Admin",
    joinedAt: "Dec 3, 2026",
    image: undefined,
  },
  {
    id: "3",
    name: "Marcus Rivera",
    email: "marcus@orca.dev",
    role: "Developer",
    joinedAt: "Dec 5, 2026",
    image: undefined,
  },
  {
    id: "4",
    name: "Priya Patel",
    email: "priya@orca.dev",
    role: "Viewer",
    joinedAt: "Dec 7, 2026",
    image: undefined,
  },
] as const

export default function TeamMembersPage() {
  const params = useParams<{ id: string }>()

  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-8">
      <PageBreadcrumb
        items={[
          { label: "Team", href: `/team/${params.id}/members` },
          { label: "Members" },
        ]}
      />

      <Card variant="stacked">
        <CardHeader>
          <CardTitle>Members</CardTitle>
        </CardHeader>

        <CardContent className="overflow-hidden p-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-4 text-xs text-muted-foreground">
                  Name
                </TableHead>
                <TableHead className="text-xs text-muted-foreground">
                  Email
                </TableHead>
                <TableHead className="text-xs text-muted-foreground">
                  Role
                </TableHead>
                <TableHead className="text-xs text-muted-foreground">
                  Joined
                </TableHead>
                <TableHead className="w-10 pr-4" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {PLACEHOLDER_MEMBERS.map((member) => (
                <TableRow key={member.id}>
                  <TableCell className="py-3 pl-4">
                    <div className="flex items-center gap-2.5">
                      <Avatar size="sm">
                        <AvatarImage src={member.image} alt={member.name} />
                        <AvatarFallback className="text-[11px]">
                          {getInitial(member.name)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium text-foreground">
                        {member.name}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="py-3 text-muted-foreground">
                    {member.email}
                  </TableCell>
                  <TableCell className="py-3">{member.role}</TableCell>
                  <TableCell className="py-3 text-muted-foreground">
                    {member.joinedAt}
                  </TableCell>
                  <TableCell className="py-3 pr-4 text-right">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Actions for ${member.name}`}
                    >
                      <MoreHorizontal className="size-4 text-muted-foreground" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

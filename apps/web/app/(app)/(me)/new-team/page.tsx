"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { authClient } from "@/lib/auth-client"
import { createForm } from "@workspace/ui/components/form"
import { useTRPC } from "@/trpc/client"

import { Skeleton } from "@workspace/ui/components/skeleton"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@workspace/ui/components/card"
import { Input } from "@workspace/ui/components/input"
import { Button } from "@workspace/ui/components/button"

type TeamFormData = {
  name: string
}

const NewTeamForm = createForm<TeamFormData>()

export default function NewTeamPage() {
  const router = useRouter()
  const trpc = useTRPC()
  const queryClient = useQueryClient()

  const createTeamMutation = useMutation(
    trpc.team.create.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: trpc.user.listTeams.queryKey(),
        })
      },
    })
  )

  const { data: session, isPending } = authClient.useSession()

  React.useEffect(() => {
    if (!isPending && !session) {
      router.replace("/auth/login")
    }
  }, [isPending, session, router])

  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-8">
      {isPending ? (
        <div className="space-y-6">
          <Skeleton className="h-52 w-full rounded-xl" />
        </div>
      ) : session ? (
        <div>
          <NewTeamForm
            onSubmit={async (d: TeamFormData) => {
              try {
                const name = d.name.trim()

                const { id } = await createTeamMutation.mutateAsync({ name })

                toast.success("Your new team has successfully been created.")
                router.push(`/team/${id}`)
              } catch (e) {
                toast.error(
                  "There was an issue whilst creating your new team. Check console for logs."
                )
                console.error(e)
              }
            }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Create a new team</CardTitle>
                <CardDescription>
                  Enter the details for your new team
                </CardDescription>
              </CardHeader>

              <CardContent className="flex flex-col space-y-2">
                <NewTeamForm.Item name="name">
                  <NewTeamForm.Label className="text-xs font-medium text-foreground">
                    Team Name
                  </NewTeamForm.Label>
                  <NewTeamForm.Field
                    required
                    rules={{
                      validate: (value) =>
                        value.trim().length > 0 || "Name cannot be empty",
                    }}
                  >
                    <Input placeholder="John Doe's Team" />
                  </NewTeamForm.Field>
                  <NewTeamForm.Error className="text-xs text-destructive" />
                </NewTeamForm.Item>
                <div className="mt-2 ml-auto flex gap-2">
                  <Button
                    variant="secondary"
                    className="rounded-full"
                    onClick={router.back}
                  >
                    Cancel
                  </Button>

                  <NewTeamForm.Submit asChild>
                    <Button variant="rounded">Create team</Button>
                  </NewTeamForm.Submit>
                </div>
              </CardContent>
            </Card>
          </NewTeamForm>
        </div>
      ) : null}
    </div>
  )
}

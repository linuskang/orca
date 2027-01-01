"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { authClient } from "@/lib/auth-client"
import { useTRPC } from "@/trpc/client"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { Input } from "@workspace/ui/components/input"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardHeader,
  CardContent,
  CardFooter,
  CardTitle,
  CardDescription,
} from "@workspace/ui/components/card"
import { createForm } from "@workspace/ui/components/form"

import Link from "next/link"

type TeamFormData = {
  name: string
}

const NewTeamForm = createForm<TeamFormData>()

export default function Page() {
  const { data: session } = authClient.useSession()
  const [newTeamId, setNewTeamId] = useState<string | null>(null)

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

  if (!session) return null

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-2xl flex-col justify-start gap-4 py-20">
      <h1 className="text-3xl font-semibold text-primary">
        Welcome to Orca 👋
      </h1>

      <p className="text-foreground">
        Hello, {session.user.name}! Thanks for trying out Orca, an app I built
        to easily manage my homelab. This app is essentially a portainer
        alternative, as I got tired of their recent transition to revamp the
        entire platform for kubenetes, and I&apos;m also not a fan of open core
        software.
      </p>

      <p className="text-foreground">
        Orca is still in early development{" "}
        <span className="font-semibold text-primary">
          (we only support docker atm)
        </span>
        , however we currently have the following features:
      </p>

      <ul className="list-disc space-y-1 pl-5 text-foreground">
        <li>
          Full suite of auth options: Password, OAuth, Passkey, and 2FA TOTP
        </li>
        <li>
          Orca Agents: Run the agent on your servers to manage them remotely.
          See resource usages, access the terminal, shutdown/restart servers.
        </li>
        <li>
          Full docker container management (start, stop, create, remove,
          restart), including volume and networking management, manage pods
          (stacks) with built in GitOps, view logs.
        </li>
        <li>
          Create teams with different role based access control. Configure roles
          with fine-grained permissions, view audit logs.
        </li>
        <li>And... it&apos;s fully open source ❤️</li>
      </ul>

      <p className="text-foreground">
        I have a lot more planned for this project, including support for
        kubernetes, a plugins marketplace, built-in backups, alerting &
        notifications, a PWA, mcp, oauth server, custom oauth clients, app
        templates & blueprints for one-click deployments, among other things.
      </p>

      <p className="text-foreground">
        But.. That&apos;s all from me. Let&apos;s get you set up!
      </p>

      <p className="text-foreground">
        To get started, you will first need to create a team. Teams are used to
        manage access to your resources. Create one below!
      </p>

      <Card className="w-full rounded-4xl">
        <NewTeamForm
          onSubmit={async (d: TeamFormData) => {
            try {
              const name = d.name.trim()
              const { id } = await createTeamMutation.mutateAsync({
                name,
              })

              setNewTeamId(id)
              toast.success("Your new team has been created!")
            } catch (e) {
              console.error(e)
              toast.error("Something went wrong")
            }
          }}
        >
          <CardHeader className="border-b">
            <CardTitle>Create a new team</CardTitle>
            <CardDescription>
              Enter the name for your new team below, and we&apos;ll create it
              for you. You can always change this later.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-4">
            <NewTeamForm.Item name="name">
              <div className="flex flex-col gap-1">
                <NewTeamForm.Label className="text-sm font-medium text-primary">
                  Team Name
                </NewTeamForm.Label>
                <NewTeamForm.Field required>
                  <Input
                    className="h-11 rounded-full bg-background!"
                    placeholder="Enter your new team name"
                    disabled={newTeamId !== null}
                  />
                </NewTeamForm.Field>
                <NewTeamForm.Error className="text-xs text-destructive" />
              </div>
            </NewTeamForm.Item>
          </CardContent>

          <CardFooter className="justify-end">
            <NewTeamForm.Submit asChild>
              <Button variant="rounded" disabled={newTeamId !== null}>
                {newTeamId !== null ? "Team created!" : "Create Team"}
              </Button>
            </NewTeamForm.Submit>
          </CardFooter>
        </NewTeamForm>
      </Card>

      {newTeamId !== null && (
        <div className="rounded-full bg-success p-2">
          <p className="text-sm text-success-foreground">
            Your new team has been created!
          </p>
        </div>
      )}

      <p className="text-foreground">
        Once you&apos;ve created your team, you can start adding resources to
        it!
      </p>

      <p className="text-foreground">
        I would highly recommend you check out{" "}
        <Link
          className="text-primary-link transition hover:text-primary-link/80"
          href="https://orca.linuskang.au/docs"
          target="_blank"
        >
          our documentation
        </Link>{" "}
        for steps on how to add your first resource.
      </p>

      <p className="text-foreground">
        And that&apos;s the end of the small onboarding process. Press the
        button below to head to your dashboard.
      </p>

      <Button
        onClick={() => router.push("/")}
        variant="rounded"
        className="self-center"
      >
        Go to your dashboard
      </Button>

      <p className="self-center text-xs text-muted-foreground">
        How was the onboarding process?{" "}
        <Link
          href="https://orca.linuskang.au/give-feedback?utm_source=orca-app&utm_medium=onboarding-feedback-link"
          className="text-primary-link transition hover:text-primary-link/80"
        >
          Give Feedback
        </Link>
      </p>

      <p className="mx-auto max-w-xs text-center text-xs text-muted-foreground">
        You can always restart this onboarding process by going to your
        account&apos;s{" "}
        <Link
          href="/my/settings/advanced"
          className="text-primary-link transition hover:text-primary-link/80"
        >
          Advanced Settings
        </Link>
        , and pressing &quot;Restart Onboarding&quot;.
      </p>
    </div>
  )
}

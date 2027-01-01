"use client"

import { useState } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { authClient } from "@/lib/auth-client"
import { useTRPC } from "@/trpc/client"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  Card,
  CardContent,
  CardTitle,
  CardDescription,
} from "@workspace/ui/components/card"
import * as Icons from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@workspace/ui/components/dialog"
import { createForm, useForm } from "@workspace/ui/components/form"
import { Input } from "@workspace/ui/components/input"

type DeleteAccountFormValues = {
  email: string
  confirmation: string
}

const DeleteAccountForm = createForm<DeleteAccountFormValues>()

export default function Page() {
  const router = useRouter()
  const trpc = useTRPC()
  const queryClient = useQueryClient()
  const { data: session } = authClient.useSession()
  const { data: teams, isPending: teamsPending } = useQuery({
    ...trpc.user.listTeams.queryOptions(),
    enabled: Boolean(session),
  })

  const [revokeSessionsOpen, setRevokeSessionsOpen] = useState(false)
  const [revokingSessions, setRevokingSessions] = useState(false)
  const [deleteAccountOpen, setDeleteAccountOpen] = useState(false)
  const [deletingAccount, setDeletingAccount] = useState(false)

  const deleteAccountForm = useForm<DeleteAccountFormValues>({
    defaultValues: {
      email: "",
      confirmation: "",
    },
  })

  const soleOwnedTeams =
    teams?.filter((team) => team.ownerId === session?.user.id) ?? []

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-6 py-8">
      <h1 className="text-3xl font-semibold text-primary">Advanced</h1>

      <Card className="w-full gap-0 rounded-4xl py-0">
        <CardContent className="divide-y divide-border px-0">
          <div className="flex w-full items-center justify-between gap-4 px-4 py-4">
            <div>
              <CardTitle>Restart Onboarding</CardTitle>
              <CardDescription>
                Was there something you missed? You can restart onboarding
                anytime.
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="rounded"
                size="lg"
                onClick={() => router.push("/onboard")}
              >
                Start <Icons.ArrowRight />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="w-full gap-0 rounded-4xl py-0">
        <CardContent className="divide-y divide-border px-0">
          <div className="flex w-full items-center justify-between gap-4 px-4 py-4">
            <div>
              <CardTitle>Log out of all other sessions</CardTitle>
              <CardDescription>
                Clear all your active user sessions. This will log you out of
                all other devices and browsers, except this one.
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Dialog
                open={revokeSessionsOpen}
                onOpenChange={(open) => {
                  if (!revokingSessions) setRevokeSessionsOpen(open)
                }}
              >
                <DialogTrigger
                  render={
                    <Button
                      variant="destructive"
                      className="rounded-full"
                      size="lg"
                    >
                      Log out of other sessions
                    </Button>
                  }
                />

                <DialogContent className="sm:max-w-md" showCloseButton={false}>
                  <DialogHeader>
                    <DialogTitle>Log out of all other sessions</DialogTitle>
                    <DialogDescription>
                      Are you sure you want to log out of all other devices and
                      browsers? Any active sessions other than this one will be
                      signed out immediately.
                    </DialogDescription>
                  </DialogHeader>

                  <DialogFooter className="mt-4 grid grid-cols-2 gap-2">
                    <DialogClose
                      render={
                        <Button
                          type="button"
                          variant="secondary"
                          size="xl"
                          className="w-full rounded-full"
                          disabled={revokingSessions}
                        >
                          Cancel
                        </Button>
                      }
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="xl"
                      className="w-full rounded-full"
                      disabled={revokingSessions}
                      onClick={async () => {
                        setRevokingSessions(true)
                        try {
                          const { error } =
                            await authClient.revokeOtherSessions()

                          if (error) {
                            toast.error(
                              error.message ??
                                "Failed to log out of other sessions."
                            )
                            return
                          }

                          setRevokeSessionsOpen(false)
                          toast.success("Logged out of all other sessions.")
                          router.refresh()
                        } finally {
                          setRevokingSessions(false)
                        }
                      }}
                    >
                      {revokingSessions && (
                        <Icons.Loader2 className="animate-spin" />
                      )}
                      Confirm
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="w-full gap-0 rounded-4xl py-0">
        <CardContent className="px-0">
          <div className="flex w-full items-start justify-between gap-4 px-4 py-4">
            <div>
              <CardTitle>Delete your account</CardTitle>
              <CardDescription>
                Delete your personal account, projects, and activity.
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Dialog
                open={deleteAccountOpen}
                onOpenChange={(open) => {
                  if (!deletingAccount) setDeleteAccountOpen(open)
                }}
                onOpenChangeComplete={(open) => {
                  if (!open) deleteAccountForm.reset()
                }}
              >
                <DialogTrigger
                  render={
                    <Button
                      variant="destructive"
                      className="rounded-full"
                      size="lg"
                      disabled={
                        !session || teamsPending || soleOwnedTeams.length > 0
                      }
                    >
                      Start <Icons.ArrowRight />
                    </Button>
                  }
                />

                <DialogContent className="sm:max-w-md" showCloseButton={false}>
                  <DeleteAccountForm
                    form={deleteAccountForm}
                    onSubmit={async (d) => {
                      if (!session) return

                      if (
                        d.email.trim().toLowerCase() !==
                        session.user.email.toLowerCase()
                      ) {
                        deleteAccountForm.setError("email", {
                          message: "Email does not match your account email.",
                        })
                        return
                      }

                      if (d.confirmation.trim() !== "delete my account") {
                        deleteAccountForm.setError("confirmation", {
                          message:
                            'Please type "delete my account" to confirm.',
                        })
                        return
                      }

                      setDeletingAccount(true)
                      try {
                        const { error } = await authClient.deleteUser({
                          callbackURL: "/auth/login",
                        })

                        if (error) {
                          deleteAccountForm.setError("confirmation", {
                            message:
                              error.message ?? "Failed to delete account.",
                          })
                          return
                        }

                        queryClient.clear()
                        setDeleteAccountOpen(false)
                        toast.success("Your account has been deleted.")
                        router.push("/auth/login")
                      } finally {
                        setDeletingAccount(false)
                      }
                    }}
                  >
                    <DialogHeader>
                      <DialogTitle>Delete your account</DialogTitle>
                      <DialogDescription>
                        This action is permanent and cannot be undone. All of
                        your personal data and account settings will be
                        permanently removed.
                      </DialogDescription>
                    </DialogHeader>

                    <div className="mt-6 flex flex-col gap-3">
                      <DeleteAccountForm.Item name="email">
                        <DeleteAccountForm.Label>
                          Enter your email{" "}
                          <span className="font-medium text-foreground">
                            {session?.user.email}
                          </span>{" "}
                          to confirm
                        </DeleteAccountForm.Label>
                        <DeleteAccountForm.Field
                          required
                          rules={{
                            validate: (value) =>
                              value.trim().toLowerCase() ===
                                (session?.user.email ?? "").toLowerCase() ||
                              "Email does not match your account email.",
                          }}
                        >
                          <Input
                            type="email"
                            className="h-11 rounded-full bg-background! text-base"
                            placeholder={
                              session?.user.email ?? "you@example.com"
                            }
                          />
                        </DeleteAccountForm.Field>
                        <DeleteAccountForm.Error className="text-xs text-destructive" />
                      </DeleteAccountForm.Item>

                      <DeleteAccountForm.Item name="confirmation">
                        <DeleteAccountForm.Label>
                          Type{" "}
                          <span className="font-medium text-foreground">
                            delete my account
                          </span>{" "}
                          to confirm
                        </DeleteAccountForm.Label>
                        <DeleteAccountForm.Field
                          required
                          rules={{
                            validate: (value) =>
                              value.trim() === "delete my account" ||
                              'Please type "delete my account" to confirm.',
                          }}
                        >
                          <Input
                            type="text"
                            className="h-11 rounded-full bg-background! text-base"
                            placeholder="delete my account"
                          />
                        </DeleteAccountForm.Field>
                        <DeleteAccountForm.Error className="text-xs text-destructive" />
                      </DeleteAccountForm.Item>
                    </div>

                    <DialogFooter className="mt-4 grid grid-cols-2 gap-2">
                      <DialogClose
                        render={
                          <Button
                            type="button"
                            variant="secondary"
                            size="xl"
                            className="w-full rounded-full"
                            disabled={deletingAccount}
                          >
                            Cancel
                          </Button>
                        }
                      />
                      <DeleteAccountForm.Submit asChild disableWhileSubmitting>
                        <Button
                          variant="destructive"
                          size="xl"
                          className="w-full rounded-full"
                        >
                          {deletingAccount && (
                            <Icons.Loader2 className="animate-spin" />
                          )}
                          Delete account
                        </Button>
                      </DeleteAccountForm.Submit>
                    </DialogFooter>
                  </DeleteAccountForm>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {soleOwnedTeams.length > 0 && (
            <div className="m-4 mt-0 space-y-3 rounded-xl bg-warning p-4 text-sm">
              <div>
                <p className="font-semibold text-warning-foreground">
                  Cannot delete account
                </p>
                <p className="mt-1 text-foreground">
                  Your account is currently the sole owner of these teams:
                </p>
              </div>

              <ul className="list-disc space-y-1 pl-6 font-semibold text-primary">
                {soleOwnedTeams.map((team) => (
                  <li key={team.id}>{team.name}</li>
                ))}
              </ul>

              <p className="text-foreground">
                You must assign another owner to these teams or delete these
                teams before you can delete your account.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

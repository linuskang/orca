"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { authClient } from "@/lib/auth-client"
import { isPasskeyCancelledError } from "@/lib/security"
import { useTRPC } from "@/trpc/client"
import { toast } from "sonner"
import { useQueryClient, useMutation } from "@tanstack/react-query"

import * as Icons from "lucide-react"
import * as BrandIcons from "@/components/icons"

import {
  Card,
  CardHeader,
  CardContent,
  CardFooter,
  CardTitle,
  CardDescription,
} from "@workspace/ui/components/card"
import { Button } from "@workspace/ui/components/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@workspace/ui/components/collapsible"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { Badge } from "@workspace/ui/components/badge"
import {
  Dialog,
  DialogHeader,
  DialogContent,
  DialogFooter,
  DialogDescription,
  DialogTitle,
  DialogClose,
  DialogTrigger,
} from "@workspace/ui/components/dialog"
import { useForm, createForm } from "@workspace/ui/components/form"
import { Input } from "@workspace/ui/components/input"

// todo: move to utils script
const dateFormatter = new Intl.DateTimeFormat("en-AU", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
})

type ChangePwdFormValues = {
  currentPwd: string
  newPwd: string
  confirmPwd: string
}

type AddPwdFormValues = {
  newPwd: string
  confirmPwd: string
}

type RenamePasskeyFormValues = {
  name: string
}

type AddPasskeyStep = "info" | "register" | "name" | "done"

const AddPwdForm = createForm<AddPwdFormValues>()
const ChangePwdForm = createForm<ChangePwdFormValues>()
const RenamePasskeyForm = createForm<RenamePasskeyFormValues>()

// todo: separate into components
export default function Page() {
  const trpc = useTRPC()
  const queryClient = useQueryClient()
  const [changePasswordOpen, setChangePasswordOpen] = useState(false)
  const [addPasswordOpen, setAddPasswordOpen] = useState(false)
  const [unlinkPasswordOpen, setUnlinkPasswordOpen] = useState(false)
  const [googleDisabled, setGoogleDisabled] = useState(false)
  const [cloudflareDisabled, setCloudflareDisabled] = useState(false)
  const [githubDisabled, setGithubDisabled] = useState(false)
  const [unlinkingPassword, setUnlinkingPassword] = useState(false)
  const [deletePasskeyOpen, setDeletePasskeyOpen] = useState(false)
  const [passkeyToDelete, setPasskeyToDelete] = useState<{
    id: string
    name?: string | null
  } | null>(null)
  const [deletingPasskey, setDeletingPasskey] = useState(false)
  const [renamePasskeyOpen, setRenamePasskeyOpen] = useState(false)
  const [passkeyToRename, setPasskeyToRename] = useState<{
    id: string
    name?: string | null
  } | null>(null)
  const [addPasskeyOpen, setAddPasskeyOpen] = useState(false)
  const [addPasskeyStep, setAddPasskeyStep] = useState<AddPasskeyStep>("info")
  const [addingPasskey, setAddingPasskey] = useState(false)
  const [addPasskeyError, setAddPasskeyError] = useState<string | null>(null)
  const [createdPasskeyId, setCreatedPasskeyId] = useState<string | null>(null)
  const [newPasskeyName, setNewPasskeyName] = useState("")
  const [savingPasskeyName, setSavingPasskeyName] = useState(false)
  const [unlinkProviderOpen, setUnlinkProviderOpen] = useState(false)
  const [providerToUnlink, setProviderToUnlink] = useState<{
    id: string
    label: string
  } | null>(null)
  const [unlinkingProvider, setUnlinkingProvider] = useState(false)
  const { data: session, isPending, refetch } = authClient.useSession()
  const { data: accounts } = useQuery({
    queryKey: ["auth", "accounts"],
    queryFn: async () => {
      const { data, error } = await authClient.listAccounts()
      if (error) throw error
      return data ?? []
    },
    enabled: Boolean(session),
  })

  const changePwdForm = useForm<ChangePwdFormValues>({
    defaultValues: {
      currentPwd: "",
      newPwd: "",
      confirmPwd: "",
    },
  })

  const addPwdForm = useForm<AddPwdFormValues>({
    defaultValues: {
      newPwd: "",
      confirmPwd: "",
    },
  })

  const renamePasskeyForm = useForm<RenamePasskeyFormValues>({
    defaultValues: {
      name: "",
    },
  })

  const setPassword = useMutation(trpc.user.setPassword.mutationOptions())

  const hasPassword =
    accounts?.some((account) => account.providerId === "credential") ?? false
  const { data: passkeys } = useQuery({
    ...trpc.user.listPasskeys.queryOptions(),
    enabled: Boolean(session),
    refetchOnMount: "always",
  })
  const passkeyCount = passkeys?.length ?? 0

  const resetAddPasskey = () => {
    setAddPasskeyStep("info")
    setAddingPasskey(false)
    setAddPasskeyError(null)
    setCreatedPasskeyId(null)
    setNewPasskeyName("")
    setSavingPasskeyName(false)
  }

  const handleRegisterPasskey = async () => {
    if (addingPasskey) return

    setAddPasskeyStep("register")
    setAddingPasskey(true)
    setAddPasskeyError(null)

    try {
      const { data, error } = await authClient.passkey.addPasskey()

      if (error) {
        if (isPasskeyCancelledError(error)) {
          setAddPasskeyError("Passkey registration was cancelled.")
        } else {
          setAddPasskeyError(
            error.message ?? "Failed to register passkey. Please try again."
          )
        }
        return
      }

      await queryClient.invalidateQueries({
        queryKey: trpc.user.listPasskeys.queryKey(),
      })

      setCreatedPasskeyId(data?.id ?? null)
      setAddPasskeyStep("name")
    } catch {
      setAddPasskeyError("Failed to register passkey. Please try again.")
    } finally {
      setAddingPasskey(false)
    }
  }

  const handleSavePasskeyName = async (e: React.FormEvent) => {
    e.preventDefault()
    if (savingPasskeyName) return

    const trimmed = newPasskeyName.trim()
    if (!trimmed || !createdPasskeyId) {
      setAddPasskeyStep("done")
      return
    }

    setSavingPasskeyName(true)
    setAddPasskeyError(null)

    try {
      const { error } = await authClient.passkey.updatePasskey({
        id: createdPasskeyId,
        name: trimmed,
      })

      if (error) {
        setAddPasskeyError(error.message ?? "Failed to save passkey name.")
        return
      }

      await queryClient.invalidateQueries({
        queryKey: trpc.user.listPasskeys.queryKey(),
      })
      setNewPasskeyName(trimmed)
      setAddPasskeyStep("done")
    } finally {
      setSavingPasskeyName(false)
    }
  }

  if (isPending) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <p>Loading...</p>
      </div>
    )
  }

  if (!session) return null

  // OAuth clients
  const googleClient = accounts?.find((a) => a.providerId === "google")
  const githubClient = accounts?.find((a) => a.providerId === "github")
  const cloudflareClient = accounts?.find((a) => a.providerId === "cloudflare")

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-6 py-8">
      <h1 className="text-3xl font-semibold text-primary">Authentication</h1>

      <Card className="w-full gap-0 rounded-4xl py-0">
        <CardHeader className="border-b py-4">
          <CardTitle>Sign-in Methods</CardTitle>
          <CardDescription>
            Choose how you want to sign into your account.
          </CardDescription>
        </CardHeader>
        <CardContent className="divide-y divide-border px-0">
          {/* Password */}
          <div className="flex w-full items-center justify-between gap-4 px-4 py-4">
            <div className="flex items-center gap-3">
              <Icons.LockKeyholeIcon className="size-5 shrink-0 text-muted-foreground" />
              <div>
                <span className="shrink-0 text-sm text-primary">Password</span>
                <p className="text-xs">
                  {hasPassword ? "Configured" : "Not configured"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {hasPassword ? (
                <>
                  <Dialog
                    open={changePasswordOpen}
                    onOpenChange={setChangePasswordOpen}
                  >
                    <DialogTrigger
                      render={
                        <Button
                          variant="secondary"
                          size="lg"
                          className="rounded-full"
                        >
                          Change Password
                        </Button>
                      }
                    />

                    <DialogContent
                      className="sm:max-w-md"
                      showCloseButton={false}
                    >
                      <ChangePwdForm
                        form={changePwdForm}
                        onSubmit={async (d) => {
                          const { newPwd, currentPwd, confirmPwd } = d

                          if (newPwd !== confirmPwd) {
                            changePwdForm.setError("confirmPwd", {
                              message: "Passwords do not match",
                            })

                            return
                          }

                          const { error } = await authClient.changePassword({
                            currentPassword: currentPwd,
                            newPassword: newPwd,
                          })

                          if (error) {
                            changePwdForm.setError("currentPwd", {
                              message: error.message,
                            })
                          } else {
                            changePwdForm.reset()
                            setChangePasswordOpen(false)
                            await refetch()

                            toast.success(
                              "Your password has successfully been changed."
                            )
                          }
                        }}
                      >
                        <DialogHeader>
                          <DialogTitle>Change Password</DialogTitle>
                        </DialogHeader>

                        <div className="mt-8 flex flex-col gap-3">
                          <ChangePwdForm.Item name="currentPwd">
                            <ChangePwdForm.Label>
                              Current Password
                            </ChangePwdForm.Label>
                            <ChangePwdForm.Field required>
                              <Input
                                type="password"
                                className="h-11 rounded-full bg-background! text-base"
                                placeholder="Enter your current password"
                              />
                            </ChangePwdForm.Field>
                            <ChangePwdForm.Error className="text-xs text-destructive" />
                          </ChangePwdForm.Item>

                          <ChangePwdForm.Item name="newPwd">
                            <ChangePwdForm.Label>
                              New Password
                            </ChangePwdForm.Label>
                            <ChangePwdForm.Field
                              required
                              rules={{
                                minLength: {
                                  value: 8,
                                  message:
                                    "Your new password must be at least 8 characters long.",
                                },
                              }}
                            >
                              <Input
                                type="password"
                                className="h-11 rounded-full bg-background! text-base"
                                placeholder="Your new password"
                              />
                            </ChangePwdForm.Field>
                            <ChangePwdForm.Error className="text-xs text-destructive" />
                          </ChangePwdForm.Item>

                          <ChangePwdForm.Item name="confirmPwd">
                            <ChangePwdForm.Label>
                              Confirm New Password
                            </ChangePwdForm.Label>
                            <ChangePwdForm.Field
                              required
                              rules={{
                                validate: (value, formValues) =>
                                  value === formValues.newPwd ||
                                  "Passwords do not match",
                              }}
                            >
                              <Input
                                type="password"
                                className="h-11 rounded-full bg-background! text-base"
                                placeholder="Confirm new password"
                              />
                            </ChangePwdForm.Field>
                            <ChangePwdForm.Error className="text-xs text-destructive" />
                          </ChangePwdForm.Item>
                        </div>

                        <DialogFooter className="mt-4 grid grid-cols-2 gap-2">
                          <DialogClose
                            render={
                              <Button
                                type="button"
                                variant="secondary"
                                size="xl"
                                className="w-full rounded-full"
                              >
                                Cancel
                              </Button>
                            }
                          />
                          <ChangePwdForm.Submit asChild disableWhileSubmitting>
                            <Button
                              variant="rounded"
                              size="xl"
                              className="w-full"
                            >
                              Save
                            </Button>
                          </ChangePwdForm.Submit>
                        </DialogFooter>
                      </ChangePwdForm>
                    </DialogContent>
                  </Dialog>

                  <Dialog
                    open={unlinkPasswordOpen}
                    onOpenChange={(open) => {
                      if (!unlinkingPassword) setUnlinkPasswordOpen(open)
                    }}
                  >
                    <DialogTrigger
                      render={
                        <Button
                          variant="destructive"
                          size="lg"
                          className="rounded-full"
                        >
                          Unlink
                        </Button>
                      }
                    />

                    <DialogContent
                      className="sm:max-w-md"
                      showCloseButton={false}
                    >
                      <DialogHeader>
                        <DialogTitle>Unlink Password</DialogTitle>
                        <DialogDescription>
                          Are you sure you want to remove password sign-in from
                          your account? You&apos;ll need another sign-in method
                          to access your account.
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
                              disabled={unlinkingPassword}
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
                          disabled={unlinkingPassword}
                          onClick={async () => {
                            setUnlinkingPassword(true)
                            try {
                              const passwordAccount = accounts?.find(
                                (account) => account.providerId === "credential"
                              ) // https://better-auth.com/docs/concepts/users-accounts#account-unlinking

                              if (passwordAccount == undefined) {
                                toast.error("Account not found")
                                return
                              }

                              const { error } = await authClient.unlinkAccount({
                                accountId: passwordAccount.id,
                              })

                              if (error) {
                                console.log(error)
                                toast.error(
                                  error.message ??
                                    "Something went wrong. Is this your last sign-in method?"
                                )
                                return
                              }

                              await queryClient.invalidateQueries({
                                queryKey: ["auth", "accounts"],
                              })
                              setUnlinkPasswordOpen(false)
                              toast.success("Password unlinked.")
                            } finally {
                              setUnlinkingPassword(false)
                            }
                          }}
                        >
                          {unlinkingPassword && (
                            <Icons.Loader2 className="animate-spin" />
                          )}
                          Confirm
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </>
              ) : (
                <Dialog
                  open={addPasswordOpen}
                  onOpenChange={setAddPasswordOpen}
                >
                  <DialogTrigger
                    render={
                      <Button
                        variant="rounded"
                        size="lg"
                        className="rounded-full"
                      >
                        Add
                      </Button>
                    }
                  />

                  <DialogContent
                    className="sm:max-w-md"
                    showCloseButton={false}
                  >
                    <AddPwdForm
                      form={addPwdForm}
                      onSubmit={async (d) => {
                        const { newPwd, confirmPwd } = d

                        if (newPwd !== confirmPwd) {
                          addPwdForm.setError("confirmPwd", {
                            message: "Passwords do not match",
                          })

                          return
                        }

                        try {
                          await setPassword.mutateAsync({ password: newPwd })
                          await queryClient.invalidateQueries({
                            queryKey: ["auth", "accounts"],
                          })
                          addPwdForm.reset()
                          setAddPasswordOpen(false)
                          toast.success("Password added.")
                        } catch (e) {
                          console.log(e)
                          addPwdForm.setError("confirmPwd", {
                            message:
                              "There was an issue whilst adding your password.",
                          })
                        }
                      }}
                    >
                      <DialogHeader>
                        <DialogTitle>Add a Password</DialogTitle>
                      </DialogHeader>

                      <div className="mt-8 flex flex-col gap-3">
                        <AddPwdForm.Item name="newPwd">
                          <AddPwdForm.Label>New Password</AddPwdForm.Label>
                          <AddPwdForm.Field
                            required
                            rules={{
                              minLength: {
                                value: 8,
                                message:
                                  "Your new password must be at least 8 characters long.",
                              },
                            }}
                          >
                            <Input
                              type="password"
                              className="h-11 rounded-full bg-background! text-base"
                              placeholder="Your new password"
                            />
                          </AddPwdForm.Field>
                          <AddPwdForm.Error className="text-xs text-destructive" />
                        </AddPwdForm.Item>

                        <AddPwdForm.Item name="confirmPwd">
                          <AddPwdForm.Label>
                            Confirm New Password
                          </AddPwdForm.Label>
                          <AddPwdForm.Field
                            required
                            rules={{
                              validate: (value, formValues) =>
                                value === formValues.newPwd ||
                                "Passwords do not match",
                            }}
                          >
                            <Input
                              type="password"
                              className="h-11 rounded-full bg-background! text-base"
                              placeholder="Confirm new password"
                            />
                          </AddPwdForm.Field>
                          <AddPwdForm.Error className="text-xs text-destructive" />
                        </AddPwdForm.Item>
                      </div>

                      <DialogFooter className="mt-4 grid grid-cols-2 gap-2">
                        <DialogClose
                          render={
                            <Button
                              type="button"
                              variant="secondary"
                              size="xl"
                              className="w-full rounded-full"
                            >
                              Cancel
                            </Button>
                          }
                        />
                        <AddPwdForm.Submit asChild disableWhileSubmitting>
                          <Button
                            variant="rounded"
                            size="xl"
                            className="w-full"
                          >
                            Save
                          </Button>
                        </AddPwdForm.Submit>
                      </DialogFooter>
                    </AddPwdForm>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </div>

          {/* Passkeys */}
          <Collapsible>
            <div className="flex w-full items-center justify-between gap-4 px-4 py-4">
              <div className="flex items-center gap-3">
                <Icons.FingerprintPattern className="size-5 shrink-0 text-muted-foreground" />
                <div>
                  <span className="shrink-0 text-sm text-primary">
                    Passkeys
                  </span>
                  {passkeyCount > 0 ? (
                    <CollapsibleTrigger className="group flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground">
                      <span>
                        {passkeyCount}{" "}
                        {passkeyCount === 1 ? "passkey" : "passkeys"} registered
                      </span>
                      <Icons.ChevronDown className="size-3.5 transition-transform group-data-[panel-open]:rotate-180" />
                    </CollapsibleTrigger>
                  ) : (
                    <p className="text-xs">None registered</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Dialog
                  open={addPasskeyOpen}
                  onOpenChange={(open) => {
                    if (!addingPasskey && !savingPasskeyName) {
                      setAddPasskeyOpen(open)
                    }
                  }}
                  onOpenChangeComplete={(open) => {
                    if (!open) resetAddPasskey()
                  }}
                >
                  <DialogTrigger
                    render={
                      <Button variant="rounded" size="lg">
                        Add Passkey
                      </Button>
                    }
                  />

                  <DialogContent
                    className="sm:max-w-md"
                    showCloseButton={false}
                  >
                    {addPasskeyStep === "info" && (
                      <>
                        <DialogHeader>
                          <DialogTitle>Add a Passkey</DialogTitle>
                          <DialogDescription>
                            Passkeys are a faster, more secure alternative to
                            passwords. Your device creates a cryptographic key
                            protected by your biometrics, PIN, or security key.
                          </DialogDescription>
                        </DialogHeader>

                        <div className="mt-4 space-y-3 text-sm">
                          <div className="flex items-start gap-3">
                            <Icons.FingerprintPattern className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                            <div>
                              <p className="font-medium text-foreground">
                                Passwordless sign-in
                              </p>
                              <p className="text-xs text-muted-foreground">
                                Sign in using Touch ID, Face ID, Windows Hello,
                                a password manager, or a hardware key.
                              </p>
                            </div>
                          </div>
                          <div className="flex items-start gap-3">
                            <Icons.ShieldCheck className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                            <div>
                              <p className="font-medium text-foreground">
                                No 2FA code required
                              </p>
                              <p className="text-xs text-muted-foreground">
                                Because a passkey verifies both your device and
                                identity, signing in with one won&apos;t require
                                an authenticator code.
                              </p>
                            </div>
                          </div>
                        </div>

                        <DialogFooter className="mt-4 grid grid-cols-2 gap-2">
                          <DialogClose
                            render={
                              <Button
                                type="button"
                                variant="secondary"
                                size="xl"
                                className="w-full rounded-full"
                              >
                                Cancel
                              </Button>
                            }
                          />
                          <Button
                            type="button"
                            variant="rounded"
                            size="xl"
                            className="w-full"
                            onClick={handleRegisterPasskey}
                          >
                            Continue
                          </Button>
                        </DialogFooter>
                      </>
                    )}

                    {addPasskeyStep === "register" && (
                      <>
                        <DialogHeader>
                          <DialogTitle>
                            {addingPasskey
                              ? "Waiting for Passkey"
                              : "Passkey Setup Incomplete"}
                          </DialogTitle>
                          <DialogDescription>
                            {addingPasskey
                              ? "Complete the prompt on your device or browser to register your passkey."
                              : "We couldn't finish registering your passkey."}
                          </DialogDescription>
                        </DialogHeader>

                        <div className="my-6 flex flex-col items-center justify-center gap-3 text-center">
                          {addPasskeyError && (
                            <p className="text-xs text-destructive">
                              {addPasskeyError}
                            </p>
                          )}
                        </div>

                        <DialogFooter className="mt-4 grid grid-cols-2 gap-2">
                          <DialogClose
                            render={
                              <Button
                                type="button"
                                variant="secondary"
                                size="xl"
                                className="w-full rounded-full"
                                disabled={addingPasskey}
                              >
                                Cancel
                              </Button>
                            }
                          />
                          <Button
                            type="button"
                            variant="rounded"
                            size="xl"
                            className="w-full"
                            disabled={addingPasskey}
                            onClick={handleRegisterPasskey}
                          >
                            {addingPasskey && (
                              <Icons.Loader2 className="animate-spin" />
                            )}
                            Try Again
                          </Button>
                        </DialogFooter>
                      </>
                    )}

                    {addPasskeyStep === "name" && (
                      <form onSubmit={handleSavePasskeyName}>
                        <DialogHeader>
                          <DialogTitle>Name Your Passkey</DialogTitle>
                          <DialogDescription>
                            Give it a name so you can easily recognize it later.
                          </DialogDescription>
                        </DialogHeader>

                        <div className="mt-6 flex flex-col gap-2">
                          <Input
                            type="text"
                            autoFocus
                            maxLength={64}
                            className="h-11 rounded-full bg-background! text-base"
                            placeholder="e.g. MacBook Touch ID"
                            value={newPasskeyName}
                            onChange={(e) => setNewPasskeyName(e.target.value)}
                            disabled={savingPasskeyName}
                          />
                          {addPasskeyError && (
                            <p className="text-xs text-destructive">
                              {addPasskeyError}
                            </p>
                          )}
                        </div>

                        <DialogFooter className="mt-4 grid grid-cols-2 gap-2">
                          <Button
                            type="button"
                            variant="secondary"
                            size="xl"
                            className="w-full rounded-full"
                            disabled={savingPasskeyName}
                            onClick={() => setAddPasskeyStep("done")}
                          >
                            Skip
                          </Button>
                          <Button
                            type="submit"
                            variant="rounded"
                            size="xl"
                            className="w-full"
                            disabled={savingPasskeyName}
                          >
                            {savingPasskeyName && (
                              <Icons.Loader2 className="animate-spin" />
                            )}
                            Save
                          </Button>
                        </DialogFooter>
                      </form>
                    )}

                    {addPasskeyStep === "done" && (
                      <>
                        <DialogHeader>
                          <DialogTitle>Passkey Added</DialogTitle>
                          <DialogDescription>
                            {newPasskeyName.trim() ? (
                              <>
                                <span className="font-medium text-foreground">
                                  {newPasskeyName.trim()}
                                </span>{" "}
                                is ready to use. You can now sign in with this
                                passkey without a password or 2FA code.
                              </>
                            ) : (
                              "Your passkey is ready to use. You can now sign in with it without a password or 2FA code."
                            )}
                          </DialogDescription>
                        </DialogHeader>

                        <DialogFooter className="mt-4">
                          <DialogClose
                            render={
                              <Button
                                type="button"
                                variant="rounded"
                                size="xl"
                                className="w-full"
                              >
                                Done
                              </Button>
                            }
                          />
                        </DialogFooter>
                      </>
                    )}
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            {passkeyCount > 0 && (
              <CollapsibleContent className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0">
                <div className="pb-2">
                  {passkeys?.map((passkey) => (
                    <div
                      key={passkey.id}
                      className="flex items-center justify-between gap-3 py-2 pr-4 pl-12"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm text-primary">
                          {passkey.name || "Passkey"}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {passkey.lastUsed
                            ? `Last used ${dateFormatter.format(new Date(passkey.lastUsed))}.`
                            : "Never used."}{" "}
                          {passkey.createdAt &&
                            `Added ${dateFormatter.format(new Date(passkey.createdAt))}.`}
                        </p>
                      </div>

                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button
                              variant="ghost"
                              size="icon-lg"
                              className="rounded-full text-muted-foreground hover:text-foreground"
                              aria-label={`${passkey.name || "Passkey"} options`}
                            >
                              <Icons.EllipsisVertical className="size-4" />
                            </Button>
                          }
                        />
                        <DropdownMenuContent align="end" className="w-40">
                          <DropdownMenuItem
                            onClick={() => {
                              setPasskeyToRename({
                                id: passkey.id,
                                name: passkey.name,
                              })
                              renamePasskeyForm.reset({
                                name: passkey.name ?? "",
                              })
                              setRenamePasskeyOpen(true)
                            }}
                          >
                            <Icons.Pencil />
                            <span>Rename</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setPasskeyToDelete({
                                id: passkey.id,
                                name: passkey.name,
                              })
                              setDeletePasskeyOpen(true)
                            }}
                          >
                            <Icons.Trash2 />
                            <span>Delete Passkey</span>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  ))}
                </div>
              </CollapsibleContent>
            )}
          </Collapsible>
          <Dialog
            open={renamePasskeyOpen}
            onOpenChange={setRenamePasskeyOpen}
            onOpenChangeComplete={(open) => {
              if (!open) {
                setPasskeyToRename(null)
                renamePasskeyForm.reset({ name: "" })
              }
            }}
          >
            <DialogContent className="sm:max-w-md" showCloseButton={false}>
              <RenamePasskeyForm
                form={renamePasskeyForm}
                onSubmit={async (d) => {
                  if (!passkeyToRename) return
                  const name = d.name.trim()

                  if (!name) {
                    renamePasskeyForm.setError("name", {
                      message: "Passkey name cannot be empty.",
                    })
                    return
                  }

                  const { error } = await authClient.passkey.updatePasskey({
                    id: passkeyToRename.id,
                    name,
                  })

                  if (error) {
                    renamePasskeyForm.setError("name", {
                      message: error.message ?? "Something went wrong",
                    })
                    return
                  }

                  await queryClient.invalidateQueries({
                    queryKey: trpc.user.listPasskeys.queryKey(),
                  })
                  setRenamePasskeyOpen(false)
                  toast.success("Passkey sucessfully renamed.")
                }}
              >
                <DialogHeader>
                  <DialogTitle>Rename Passkey</DialogTitle>
                </DialogHeader>

                <div className="mt-8 flex flex-col gap-3">
                  <RenamePasskeyForm.Item name="name">
                    <RenamePasskeyForm.Label>Name</RenamePasskeyForm.Label>
                    <RenamePasskeyForm.Field required>
                      <Input
                        type="text"
                        className="h-11 rounded-full bg-background! text-base"
                        placeholder="Passkey name"
                      />
                    </RenamePasskeyForm.Field>
                    <RenamePasskeyForm.Error className="text-xs text-destructive" />
                  </RenamePasskeyForm.Item>
                </div>

                <DialogFooter className="mt-4 grid grid-cols-2 gap-2">
                  <DialogClose
                    render={
                      <Button
                        type="button"
                        variant="secondary"
                        size="xl"
                        className="w-full rounded-full"
                      >
                        Cancel
                      </Button>
                    }
                  />
                  <RenamePasskeyForm.Submit asChild disableWhileSubmitting>
                    <Button variant="rounded" size="xl" className="w-full">
                      Save
                    </Button>
                  </RenamePasskeyForm.Submit>
                </DialogFooter>
              </RenamePasskeyForm>
            </DialogContent>
          </Dialog>
          <Dialog
            open={deletePasskeyOpen}
            onOpenChange={(open) => {
              if (!deletingPasskey) setDeletePasskeyOpen(open)
            }}
            onOpenChangeComplete={(open) => {
              if (!open) setPasskeyToDelete(null)
            }}
          >
            <DialogContent className="sm:max-w-md" showCloseButton={false}>
              <DialogHeader>
                <DialogTitle>Delete Passkey</DialogTitle>
                <DialogDescription>
                  Are you sure you want to delete{" "}
                  <span className="font-medium text-foreground">
                    {passkeyToDelete?.name || "this passkey"}
                  </span>
                  ? This action cannot be undone. You will no longer be able to
                  sign in with this passkey.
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
                      disabled={deletingPasskey}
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
                  disabled={deletingPasskey}
                  onClick={async () => {
                    if (!passkeyToDelete) return
                    setDeletingPasskey(true)
                    try {
                      const { error } = await authClient.passkey.deletePasskey({
                        id: passkeyToDelete.id,
                      })

                      if (error) {
                        toast.error(error.message ?? "Something went wrong")
                        return
                      }

                      await queryClient.invalidateQueries({
                        queryKey: trpc.user.listPasskeys.queryKey(),
                      })
                      setDeletePasskeyOpen(false)
                      toast.success("Passkey deleted.")
                    } finally {
                      setDeletingPasskey(false)
                    }
                  }}
                >
                  {deletingPasskey && (
                    <Icons.Loader2 className="animate-spin" />
                  )}
                  Delete
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* OAuth clients */}

          {/* Google */}
          <div className="flex w-full items-center justify-between gap-4 px-4 py-4">
            <div className="flex items-center gap-3">
              <BrandIcons.GoogleSVG className="size-5 shrink-0" />
              <div>
                <span className="shrink-0 text-sm text-primary">Google</span>
                <p className="text-xs">
                  {googleClient ? "Linked" : "Not linked"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {googleClient ? (
                <Button
                  variant="destructive"
                  size="lg"
                  className="rounded-full"
                  onClick={() => {
                    setProviderToUnlink({
                      id: googleClient.id,
                      label: "Google",
                    })
                    setUnlinkProviderOpen(true)
                  }}
                >
                  Unlink account
                </Button>
              ) : (
                <Button
                  variant="rounded"
                  size="lg"
                  disabled={googleDisabled}
                  onClick={async () => {
                    setGoogleDisabled(true)

                    await authClient.linkSocial({
                      provider: "google",
                      callbackURL: "/my/settings/auth",
                    })
                  }}
                >
                  Link account
                </Button>
              )}
            </div>
          </div>

          {/* Github */}
          <div className="flex w-full items-center justify-between gap-4 px-4 py-4">
            <div className="flex items-center gap-3">
              <BrandIcons.GithubSVG className="size-5 shrink-0" />
              <div>
                <span className="shrink-0 text-sm text-primary">Github</span>
                <p className="text-xs">
                  {githubClient ? "Linked" : "Not linked"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {githubClient ? (
                <Button
                  variant="destructive"
                  size="lg"
                  className="rounded-full"
                  onClick={() => {
                    setProviderToUnlink({
                      id: githubClient.id,
                      label: "GitHub",
                    })
                    setUnlinkProviderOpen(true)
                  }}
                >
                  Unlink account
                </Button>
              ) : (
                <Button
                  variant="rounded"
                  size="lg"
                  disabled={githubDisabled}
                  onClick={async () => {
                    setGithubDisabled(true)

                    await authClient.linkSocial({
                      provider: "github",
                      callbackURL: "/my/settings/auth",
                    })
                  }}
                >
                  Link account
                </Button>
              )}
            </div>
          </div>

          {/* Cloudflare */}
          <div className="flex w-full items-center justify-between gap-4 px-4 py-4">
            <div className="flex items-center gap-3">
              <BrandIcons.CloudflareSVG className="size-5 shrink-0" />
              <div>
                <span className="shrink-0 text-sm text-primary">
                  Cloudflare
                </span>
                <p className="text-xs">
                  {cloudflareClient ? "Linked" : "Not linked"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {cloudflareClient ? (
                <Button
                  variant="destructive"
                  size="lg"
                  className="rounded-full"
                  onClick={() => {
                    setProviderToUnlink({
                      id: cloudflareClient.id,
                      label: "Cloudflare",
                    })
                    setUnlinkProviderOpen(true)
                  }}
                >
                  Unlink account
                </Button>
              ) : (
                <Button
                  variant="rounded"
                  size="lg"
                  disabled={cloudflareDisabled}
                  onClick={async () => {
                    setCloudflareDisabled(true)

                    await authClient.linkSocial({
                      provider: "cloudflare",
                      callbackURL: "/my/settings/auth",
                    })
                  }}
                >
                  Link account
                </Button>
              )}
            </div>
          </div>

          <Dialog
            open={unlinkProviderOpen}
            onOpenChange={(open) => {
              if (!unlinkingProvider) setUnlinkProviderOpen(open)
            }}
            onOpenChangeComplete={(open) => {
              if (!open) setProviderToUnlink(null)
            }}
          >
            <DialogContent className="sm:max-w-md" showCloseButton={false}>
              <DialogHeader>
                <DialogTitle>
                  Unlink {providerToUnlink?.label ?? "Account"}
                </DialogTitle>
                <DialogDescription>
                  Are you sure you want to unlink your{" "}
                  <span className="font-medium text-foreground">
                    {providerToUnlink?.label ?? "OAuth"}
                  </span>{" "}
                  account? You will no longer be able to sign in with{" "}
                  {providerToUnlink?.label ?? "this provider"}, and you&apos;ll
                  need another sign-in method to access your account.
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
                      disabled={unlinkingProvider}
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
                  disabled={unlinkingProvider}
                  onClick={async () => {
                    if (!providerToUnlink) return
                    setUnlinkingProvider(true)
                    try {
                      const { error } = await authClient.unlinkAccount({
                        accountId: providerToUnlink.id,
                      })

                      if (error) {
                        toast.error(
                          error.message ??
                            "Something went wrong. Is this your last sign-in method?"
                        )
                        return
                      }

                      await queryClient.invalidateQueries({
                        queryKey: ["auth", "accounts"],
                      })
                      setUnlinkProviderOpen(false)
                      toast.success(
                        `${providerToUnlink.label} account unlinked.`
                      )
                    } finally {
                      setUnlinkingProvider(false)
                    }
                  }}
                >
                  {unlinkingProvider && (
                    <Icons.Loader2 className="animate-spin" />
                  )}
                  Confirm
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>

      {/* 2FA TOTP */}
      <Card className="w-full gap-0 rounded-4xl py-0">
        <CardHeader className="flex flex-row items-center justify-between border-b py-4">
          <div>
            <CardTitle>
              Two-factor authentication
              {session.user.twoFactorEnabled ? (
                <Badge variant="success" className="ml-2">
                  <Icons.CircleCheck className="size-3.5 fill-success-foreground text-success" />
                  Enabled
                </Badge>
              ) : (
                <Badge className="ml-2 bg-warning text-warning-foreground">
                  <Icons.TriangleAlert className="shrink-0 fill-warning-foreground text-warning" />
                  Not Enabled
                </Badge>
              )}
            </CardTitle>
            <CardDescription>
              Add an additional layer of security to your account.
            </CardDescription>
          </div>
          {session.user.twoFactorEnabled ? (
            <Button
              variant="secondary"
              size="lg"
              className="justify-end rounded-full"
            >
              Disable
            </Button>
          ) : (
            <Button variant="rounded" size="lg">
              Enable
            </Button>
          )}
        </CardHeader>
        <CardContent className="divide-y divide-border px-0">
          <div className="flex w-full items-center justify-between gap-4 px-4 py-4">
            <div className="flex items-center gap-3">
              <Icons.RectangleEllipsis className="size-5 shrink-0 text-muted-foreground" />
              <div>
                <span className="shrink-0 text-sm text-primary">
                  Authenticator App
                </span>
                <p className="text-xs">
                  {hasPassword ? "Configured" : "Not configured"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="lg"
                className="rounded-full"
                disabled={!session.user.twoFactorEnabled}
              >
                Reset
              </Button>
            </div>
          </div>
          <div className="flex w-full items-center justify-between gap-4 px-4 py-4">
            <div className="flex items-center gap-3">
              <Icons.KeyRound className="size-5 shrink-0 text-muted-foreground" />
              <div>
                <span className="shrink-0 text-sm text-primary">
                  Recovery codes
                </span>
                <p className="text-xs">
                  Use these codes to access your account if you lose access to
                  your authenticator app.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="lg"
                className="rounded-full"
                disabled={!session.user.twoFactorEnabled}
              >
                Regenerate Codes
              </Button>
            </div>
          </div>
          <div className="flex w-full items-center justify-between gap-4 px-4 py-4">
            <div className="flex items-center gap-3">
              <Icons.Fingerprint className="size-5 shrink-0 text-muted-foreground" />
              <div>
                <span className="shrink-0 text-sm text-primary">Passkeys</span>
                <p className="text-xs">
                  An alternative to password login. Signing in with a passkey
                  won&apos;t require an authenticator code. Register passkeys in
                  the above section.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

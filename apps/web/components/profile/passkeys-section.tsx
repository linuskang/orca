"use client"

import * as React from "react"
import { toast } from "sonner"
import { KeyRound, Loader2, Plus } from "lucide-react"

import { authClient, type Passkey } from "@/lib/auth-client"
import { isPasskeyCancelledError } from "@/lib/security"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@workspace/ui/components/alert-dialog"
import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Skeleton } from "@workspace/ui/components/skeleton"

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
})

function formatPasskeyMetadata(passkey: Passkey) {
  const parsed = passkey.createdAt ? new Date(passkey.createdAt) : null
  if (!parsed || Number.isNaN(parsed.getTime())) {
    return null
  }
  return `Added ${dateFormatter.format(parsed)}`
}

function PasskeyActions({
  passkey,
  onDelete,
}: {
  passkey: Passkey
  onDelete: (passkey: Passkey) => void
}) {
  return (
    <Button
      type="button"
      variant="destructive"
      size="sm"
      className="shrink-0"
      onClick={() => onDelete(passkey)}
    >
      Delete
    </Button>
  )
}

export function PasskeysSection({
  variant = "default",
}: {
  variant?: "default" | "card"
} = {}) {
  const { data: passkeys, isPending } = authClient.useListPasskeys()
  const [addOpen, setAddOpen] = React.useState(false)
  const [deletingPasskey, setDeletingPasskey] = React.useState<Passkey | null>(
    null
  )

  const items = passkeys ?? []

  const dialogs = (
    <>
      <AddPasskeyDialog open={addOpen} onOpenChange={setAddOpen} />

      <DeletePasskeyDialog
        passkey={deletingPasskey}
        onOpenChange={(open) => {
          if (!open) setDeletingPasskey(null)
        }}
      />
    </>
  )

  if (variant === "card") {
    return (
      <>
        <Card>
          <CardHeader>
            <CardTitle>Passkeys</CardTitle>
            <CardDescription>
              Sign in using biometrics or a security key.
            </CardDescription>

            <CardAction>
              <Button
                type="button"
                variant="default"
                size="sm"
                onClick={() => setAddOpen(true)}
              >
                <Plus />
                Add passkey
              </Button>
            </CardAction>
          </CardHeader>

          {isPending ? (
            <CardContent>
              <Skeleton className="h-10 w-full rounded-md" />
            </CardContent>
          ) : items.length > 0 ? (
            <CardContent className="divide-y divide-inner-border p-0">
              {items.map((passkey) => (
                <div
                  key={passkey.id}
                  className="flex items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                      <KeyRound className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-foreground">
                        {passkey.name || "Passkey"}
                      </p>
                      <p className="truncate text-[11px] text-muted-foreground">
                        {formatPasskeyMetadata(passkey)}
                      </p>
                    </div>
                  </div>

                  <PasskeyActions
                    passkey={passkey}
                    onDelete={setDeletingPasskey}
                  />
                </div>
              ))}
            </CardContent>
          ) : (
            <CardContent className="flex flex-col items-center justify-center py-8 text-center">
              <div className="mb-2.5 flex size-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <KeyRound className="size-4" />
              </div>
              <p className="text-xs font-medium text-foreground">
                No passkeys configured
              </p>
              <p className="mt-1 max-w-xs text-[11px] text-muted-foreground">
                Add a passkey to sign in faster using biometrics or a security
                key.
              </p>
            </CardContent>
          )}
        </Card>

        {dialogs}
      </>
    )
  }

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-4 rounded-lg border border-sidebar-border px-3.5 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
            <KeyRound className="size-3.5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-foreground">Passkeys</p>
            <p className="text-[11px] text-muted-foreground">
              Sign in using biometrics or a security key.
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="xs"
          onClick={() => setAddOpen(true)}
        >
          <Plus />
          Add passkey
        </Button>
      </div>

      {isPending ? (
        <Skeleton className="h-12 w-full rounded-lg" />
      ) : items.length > 0 ? (
        <div className="space-y-1.5">
          {items.map((passkey) => (
            <div
              key={passkey.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-sidebar-border bg-card/40 px-3.5 py-2"
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-foreground">
                  {passkey.name || "Passkey"}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {formatPasskeyMetadata(passkey)}
                </p>
              </div>

              <PasskeyActions
                passkey={passkey}
                onDelete={setDeletingPasskey}
              />
            </div>
          ))}
        </div>
      ) : null}

      {dialogs}
    </div>
  )
}

function AddPasskeyDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const [name, setName] = React.useState("")
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!open) {
      setName("")
      setSubmitting(false)
      setError(null)
    }
  }, [open])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()

    setSubmitting(true)
    setError(null)

    const trimmedName = name.trim()
    const { error: addError } = await authClient.passkey.addPasskey({
      name: trimmedName || undefined,
    })

    setSubmitting(false)

    if (addError) {
      if (!isPasskeyCancelledError(addError)) {
        setError(addError.message ?? "Failed to register passkey")
      }
      return
    }

    toast.success("Passkey added")
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="sm:max-w-sm">
        <form onSubmit={handleAdd} className="space-y-4">
          <DialogHeader>
            <DialogTitle className="text-sm font-semibold">
              Add a passkey
            </DialogTitle>
            <DialogDescription className="text-xs">
              Give this passkey a name so you can recognize it later, then
              complete the prompt on your device.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-1.5">
            <Label htmlFor="passkey-name" className="text-xs">
              Name (optional)
            </Label>
            <Input
              id="passkey-name"
              placeholder="e.g. MacBook Touch ID"
              autoFocus
              maxLength={64}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            {error && <p className="text-xs text-destructive">{error}</p>}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={submitting}>
              {submitting && <Loader2 className="animate-spin" />}
              Continue
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function DeletePasskeyDialog({
  passkey,
  onOpenChange,
}: {
  passkey: Passkey | null
  onOpenChange: (open: boolean) => void
}) {
  const [deleting, setDeleting] = React.useState(false)

  const handleDelete = async () => {
    if (!passkey) return

    setDeleting(true)
    const { error } = await authClient.passkey.deletePasskey({
      id: passkey.id,
    })
    setDeleting(false)

    if (error) {
      toast.error(error.message ?? "Failed to remove passkey")
      return
    }

    toast.success("Passkey removed")
    onOpenChange(false)
  }

  return (
    <AlertDialog open={Boolean(passkey)} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-sm font-semibold">
            Remove passkey
          </AlertDialogTitle>
          <AlertDialogDescription className="text-xs">
            Are you sure you want to remove{" "}
            <span className="font-medium text-foreground">
              {passkey?.name || "this passkey"}
            </span>
            ? You will no longer be able to sign in with it.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel size="sm" disabled={deleting}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            size="sm"
            disabled={deleting}
            onClick={handleDelete}
          >
            {deleting && <Loader2 className="animate-spin" />}
            Remove
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

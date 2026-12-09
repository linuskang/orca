"use client"

import * as React from "react"
import { QRCodeSVG } from "qrcode.react"
import { toast } from "sonner"
import { Check, Copy, Loader2, LockKeyhole } from "lucide-react"

import { authClient } from "@/lib/auth-client"
import { parseTotpSecret } from "@/lib/security"
import { BackupCodesGrid } from "@/components/profile/backup-codes-grid"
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { Input } from "@workspace/ui/components/input"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@workspace/ui/components/input-otp"
import { Label } from "@workspace/ui/components/label"

export function TwoFactorSection({
  enabled,
  email,
}: {
  enabled: boolean
  email?: string
}) {
  const [enableOpen, setEnableOpen] = React.useState(false)
  const [regenerateOpen, setRegenerateOpen] = React.useState(false)
  const [disableOpen, setDisableOpen] = React.useState(false)

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Two-Factor Authentication</CardTitle>
          <CardDescription>
            Add an extra layer of security when signing in with a password.
          </CardDescription>
          {!enabled && (
            <CardAction>
              <Button
                type="button"
                size="sm"
                onClick={() => setEnableOpen(true)}
              >
                Set up
              </Button>
            </CardAction>
          )}
        </CardHeader>

        {enabled ? (
          <CardContent>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                  <LockKeyhole className="size-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-foreground">
                    Authenticator app
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Authenticator app and backup codes are active.
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setRegenerateOpen(true)}
                >
                  Regenerate backup codes
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => setDisableOpen(true)}
                >
                  Disable
                </Button>
              </div>
            </div>
          </CardContent>
        ) : (
          <CardContent className="flex flex-col items-center justify-center py-8 text-center">
            <div className="mb-2.5 flex size-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <LockKeyhole className="size-4" />
            </div>
            <p className="text-xs font-medium text-foreground">
              Two-factor authentication is not enabled
            </p>
            <p className="mt-1 max-w-xs text-[11px] text-muted-foreground">
              Add an authenticator app to require a verification code when
              signing in with a password.
            </p>
          </CardContent>
        )}
      </Card>

      <EnableTwoFactorDialog
        open={enableOpen}
        onOpenChange={setEnableOpen}
        email={email}
      />
      <RegenerateBackupCodesDialog
        open={regenerateOpen}
        onOpenChange={setRegenerateOpen}
        email={email}
      />
      <DisableTwoFactorDialog
        open={disableOpen}
        onOpenChange={setDisableOpen}
      />
    </>
  )
}

function PasswordConfirmForm({
  title,
  description,
  submitLabel,
  submitVariant = "default",
  onCancel,
  onConfirm,
}: {
  title: string
  description: string
  submitLabel: string
  submitVariant?: "default" | "destructive"
  onCancel: () => void
  onConfirm: (password: string) => Promise<string | null>
}) {
  const inputId = React.useId()
  const [password, setPassword] = React.useState("")
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!password || submitting) return

    setSubmitting(true)
    setError(null)

    try {
      const errorMessage = await onConfirm(password)
      if (errorMessage) {
        setError(errorMessage)
      } else {
        setPassword("")
      }
    } catch {
      setError("Something went wrong. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="min-w-0 space-y-4">
      <DialogHeader>
        <DialogTitle className="text-sm font-semibold">{title}</DialogTitle>
        <DialogDescription className="text-xs">{description}</DialogDescription>
      </DialogHeader>

      <div className="space-y-1.5">
        <Label htmlFor={inputId} className="text-xs">
          Current password
        </Label>
        <Input
          id={inputId}
          type="password"
          autoComplete="current-password"
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && <p className="text-xs text-destructive">{error}</p>}
      </div>

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={submitting}
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant={submitVariant}
          size="sm"
          disabled={submitting || !password}
        >
          {submitting && <Loader2 className="animate-spin" />}
          {submitLabel}
        </Button>
      </DialogFooter>
    </form>
  )
}

type EnableStep = "password" | "verify" | "backup-codes"

function EnableTwoFactorDialog({
  open,
  onOpenChange,
  email,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  email?: string
}) {
  const [step, setStep] = React.useState<EnableStep>("password")
  const [totpURI, setTotpURI] = React.useState("")
  const [backupCodes, setBackupCodes] = React.useState<string[]>([])
  const [code, setCode] = React.useState("")
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [secretCopied, setSecretCopied] = React.useState(false)
  const copyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  const reset = () => {
    setStep("password")
    setTotpURI("")
    setBackupCodes([])
    setCode("")
    setSubmitting(false)
    setError(null)
    setSecretCopied(false)
  }

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const rawSecret = React.useMemo(
    () => (totpURI ? parseTotpSecret(totpURI) : null),
    [totpURI]
  )

  const handleCopySecret = async () => {
    if (!rawSecret) return
    try {
      await navigator.clipboard.writeText(rawSecret)
      setSecretCopied(true)
      toast.success("Setup key copied.")
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = setTimeout(() => setSecretCopied(false), 2000)
    } catch {
      toast.error("Failed to copy setup key.")
    }
  }

  const handleConfirmPassword = async (password: string) => {
    const { data, error: enableError } = await authClient.twoFactor.enable({
      password,
    })

    if (enableError) {
      return enableError.message ?? "Failed to start 2FA setup."
    }

    if (!data || !("totpURI" in data) || !data.totpURI) {
      return "Unexpected response from authentication server."
    }

    setTotpURI(data.totpURI)
    setBackupCodes(data.backupCodes ?? [])
    setStep("verify")
    return null
  }

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault()
    if (code.length !== 6 || submitting) return

    setSubmitting(true)
    setError(null)

    try {
      const { error: verifyError } = await authClient.twoFactor.verifyTotp({
        code,
      })

      if (verifyError) {
        setError(verifyError.message ?? "Invalid verification code.")
        setCode("")
        return
      }

      toast.success("Two-factor authentication enabled.")
      setStep("backup-codes")
    } catch {
      setError("Failed to verify code. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={(nextOpen) => {
        if (!nextOpen) reset()
      }}
    >
      <DialogContent showCloseButton={false} className="sm:max-w-sm">
        {step === "password" && (
          <PasswordConfirmForm
            title="Set up two-factor authentication"
            description="Confirm your current password to continue."
            submitLabel="Continue"
            onCancel={() => onOpenChange(false)}
            onConfirm={handleConfirmPassword}
          />
        )}

        {step === "verify" && (
          <form onSubmit={handleVerifyCode} className="min-w-0 space-y-4">
            <DialogHeader>
              <DialogTitle className="text-sm font-semibold">
                Scan QR code
              </DialogTitle>
              <DialogDescription className="text-xs">
                Scan this code with your authenticator app, then enter the
                6-digit code below.
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-col items-center gap-2.5">
              <div className="rounded-lg border border-border bg-white p-3">
                <QRCodeSVG value={totpURI} size={156} level="M" />
              </div>

              {rawSecret && (
                <button
                  type="button"
                  onClick={handleCopySecret}
                  className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
                >
                  {secretCopied ? (
                    <>
                      <Check className="size-3" />
                      Copied setup key
                    </>
                  ) : (
                    <>
                      <Copy className="size-3" />
                      Manual Setup
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="flex flex-col items-center gap-2">
              <Label htmlFor="verify-totp-code" className="text-xs">
                Verification code
              </Label>
              <InputOTP
                id="verify-totp-code"
                maxLength={6}
                inputMode="numeric"
                pattern="^[0-9]*$"
                autoFocus
                value={code}
                onChange={(value) => setCode(value.replace(/\D/g, ""))}
              >
                <InputOTPGroup>
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                </InputOTPGroup>
                <InputOTPSeparator />
                <InputOTPGroup>
                  <InputOTPSlot index={3} />
                  <InputOTPSlot index={4} />
                  <InputOTPSlot index={5} />
                </InputOTPGroup>
              </InputOTP>
              {error && (
                <p className="text-center text-xs text-destructive">{error}</p>
              )}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={submitting}
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={submitting || code.length !== 6}
              >
                {submitting && <Loader2 className="animate-spin" />}
                Verify and enable
              </Button>
            </DialogFooter>
          </form>
        )}

        {step === "backup-codes" && (
          <div className="min-w-0 space-y-4">
            <DialogHeader>
              <DialogTitle className="text-sm font-semibold">
                Save your backup codes
              </DialogTitle>
              <DialogDescription className="text-xs">
                Store these single-use codes somewhere safe. You can use them to
                sign in if you lose access to your authenticator app.
              </DialogDescription>
            </DialogHeader>

            <BackupCodesGrid codes={backupCodes} email={email} />

            <DialogFooter>
              <Button
                type="button"
                size="sm"
                onClick={() => onOpenChange(false)}
              >
                Done
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

function RegenerateBackupCodesDialog({
  open,
  onOpenChange,
  email,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  email?: string
}) {
  const [codes, setCodes] = React.useState<string[] | null>(null)

  const handleGenerate = async (password: string) => {
    const { data, error: generateError } =
      await authClient.twoFactor.generateBackupCodes({ password })

    if (generateError) {
      return generateError.message ?? "Failed to generate backup codes."
    }

    setCodes(data?.backupCodes ?? [])
    toast.success("New backup codes generated.")
    return null
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={(nextOpen) => {
        if (!nextOpen) setCodes(null)
      }}
    >
      <DialogContent showCloseButton={false} className="sm:max-w-sm">
        {codes === null ? (
          <PasswordConfirmForm
            title="Generate new backup codes"
            description="Generating a new set of backup codes will invalidate any unused previous codes."
            submitLabel="Generate codes"
            onCancel={() => onOpenChange(false)}
            onConfirm={handleGenerate}
          />
        ) : (
          <div className="min-w-0 space-y-4">
            <DialogHeader>
              <DialogTitle className="text-sm font-semibold">
                Your new backup codes
              </DialogTitle>
              <DialogDescription className="text-xs">
                Previous backup codes are no longer valid. Save these in a safe
                place.
              </DialogDescription>
            </DialogHeader>

            <BackupCodesGrid codes={codes} email={email} />

            <DialogFooter>
              <Button
                type="button"
                size="sm"
                onClick={() => onOpenChange(false)}
              >
                Done
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

function DisableTwoFactorDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const handleDisable = async (password: string) => {
    const { error: disableError } = await authClient.twoFactor.disable({
      password,
    })

    if (disableError) {
      return disableError.message ?? "Failed to disable 2FA."
    }

    toast.success("Two-factor authentication disabled.")
    onOpenChange(false)
    return null
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="sm:max-w-sm">
        <PasswordConfirmForm
          title="Disable two-factor authentication"
          description="Signing in with your password will no longer require a verification code. Confirm your password to continue."
          submitLabel="Disable 2FA"
          submitVariant="destructive"
          onCancel={() => onOpenChange(false)}
          onConfirm={handleDisable}
        />
      </DialogContent>
    </Dialog>
  )
}

"use client"

import { authClient } from "@/lib/auth-client"
import { useRouter } from "next/navigation"
import { useState } from "react"

import Image from "next/image"
import Link from "next/link"

import { createForm, useForm } from "@workspace/ui/components/form"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@workspace/ui/components/input-otp"

type TOTPFormValues = {
  code: string
}

type BackupCodeFormValues = {
  backupCode: string
}

const TOTPForm = createForm<TOTPFormValues>()
const BackupCodeForm = createForm<BackupCodeFormValues>()

export default function Page() {
  const [tab, setTab] = useState<"totp" | "backupCode">("totp")
  const [sessionExpired, setSessionExpired] = useState(false)

  const router = useRouter()

  const totpForm = useForm<TOTPFormValues>({
    defaultValues: {
      code: "",
    },
  })

  const backupCodeForm = useForm<BackupCodeFormValues>({
    defaultValues: {
      backupCode: "",
    },
  })

  const handleTabChange = (nextTab: "totp" | "backupCode") => {
    setTab(nextTab)
    setSessionExpired(false)
    totpForm.clearErrors()
    backupCodeForm.clearErrors()
  }

  return (
    <main className="min-h-screen bg-secondary-background pt-20">
      <div className="mx-auto flex max-w-sm flex-col items-start">
        {/* Logo */}
        <div className="self-center rounded-xl bg-black p-1">
          <Image
            src="/dark-orca-logo.svg"
            alt="Orca Logo"
            width={30}
            height={30}
          />
        </div>

        <h1 className="mt-4 self-center text-2xl font-semibold text-primary">
          Sign in to Orca
        </h1>

        <div className="flex w-full flex-col">
          <p className="mx-auto mt-4 text-center text-sm">
            {tab === "totp"
              ? "Open your authenticator app to view your one-time password."
              : "Enter one of your backup codes from when you configured 2FA to sign in."}
          </p>

          {tab === "totp" ? (
            <TOTPForm
              form={totpForm}
              onSubmit={async (d) => {
                setSessionExpired(false)

                const { error } = await authClient.twoFactor.verifyTotp({
                  code: d.code,
                })

                if (error) {
                  if (error.code === "INVALID_TWO_FACTOR_COOKIE") {
                    setSessionExpired(true)
                    totpForm.setError("code", {
                      message:
                        "Your sign-in session expired. Please sign in again.",
                    })
                    return
                  }

                  totpForm.setValue("code", "")
                  totpForm.setError("code", {
                    message:
                      error.message ?? "Verification failed. Please try again.",
                  })
                  return
                }

                router.push("/")
              }}
            >
              <div className="mt-6 flex flex-col items-center gap-3">
                <TOTPForm.Item name="code">
                  <div className="flex flex-col items-center gap-2">
                    <TOTPForm.Label>
                      <span className="text-sm text-primary">
                        One-time password
                      </span>
                    </TOTPForm.Label>

                    <TOTPForm.Field
                      required
                      rules={{
                        minLength: {
                          value: 6,
                          message: "Enter the 6-digit verification code.",
                        },
                      }}
                    >
                      <InputOTP
                        maxLength={6}
                        inputMode="numeric"
                        pattern="^[0-9]*$"
                        autoFocus
                      >
                        <InputOTPGroup>
                          <InputOTPSlot
                            index={0}
                            className="size-11 bg-background! text-base"
                          />
                          <InputOTPSlot
                            index={1}
                            className="size-11 bg-background! text-base"
                          />
                          <InputOTPSlot
                            index={2}
                            className="size-11 bg-background! text-base"
                          />
                        </InputOTPGroup>
                        <InputOTPSeparator />
                        <InputOTPGroup>
                          <InputOTPSlot
                            index={3}
                            className="size-11 bg-background! text-base"
                          />
                          <InputOTPSlot
                            index={4}
                            className="size-11 bg-background! text-base"
                          />
                          <InputOTPSlot
                            index={5}
                            className="size-11 bg-background! text-base"
                          />
                        </InputOTPGroup>
                      </InputOTP>
                    </TOTPForm.Field>

                    <TOTPForm.Error
                      name="code"
                      className="text-center text-xs text-destructive"
                    />
                  </div>
                </TOTPForm.Item>

                {sessionExpired ? (
                  <Button
                    type="button"
                    variant="rounded"
                    size="xl"
                    className="mt-2 w-full rounded-full text-base"
                    onClick={() => router.push("/auth/login")}
                  >
                    Return to sign in
                  </Button>
                ) : (
                  <TOTPForm.Submit asChild disableWhileSubmitting>
                    <Button
                      variant="rounded"
                      size="xl"
                      className="mt-2 w-full rounded-full text-base"
                    >
                      Verify
                    </Button>
                  </TOTPForm.Submit>
                )}
              </div>
            </TOTPForm>
          ) : (
            <BackupCodeForm
              form={backupCodeForm}
              onSubmit={async (d) => {
                setSessionExpired(false)
                const trimmed = d.backupCode.trim()
                if (!trimmed) {
                  backupCodeForm.setError("backupCode", {
                    message: "Enter a backup code.",
                  })
                  return
                }

                const { error } = await authClient.twoFactor.verifyBackupCode({
                  code: trimmed,
                })

                if (error) {
                  if (error.code === "INVALID_TWO_FACTOR_COOKIE") {
                    setSessionExpired(true)
                    backupCodeForm.setError("backupCode", {
                      message:
                        "Your sign-in session expired. Please sign in again.",
                    })
                    return
                  }

                  backupCodeForm.setError("backupCode", {
                    message:
                      error.message ?? "Verification failed. Please try again.",
                  })
                  return
                }

                router.push("/")
              }}
            >
              <div className="mt-6 flex flex-col gap-3">
                <BackupCodeForm.Item name="backupCode">
                  <div className="flex flex-col gap-2">
                    <span className="text-center text-sm text-primary">
                      Backup code
                    </span>

                    <BackupCodeForm.Field required>
                      <Input
                        type="text"
                        autoComplete="one-time-code"
                        autoFocus
                        className="h-11 rounded-full bg-background!"
                      />
                    </BackupCodeForm.Field>

                    <BackupCodeForm.Error
                      name="backupCode"
                      className="text-xs text-destructive"
                    />
                  </div>
                </BackupCodeForm.Item>

                {sessionExpired ? (
                  <Button
                    type="button"
                    variant="rounded"
                    size="xl"
                    className="mt-2 w-full rounded-full text-base"
                    onClick={() => router.push("/auth/login")}
                  >
                    Return to sign in
                  </Button>
                ) : (
                  <BackupCodeForm.Submit asChild disableWhileSubmitting>
                    <Button
                      variant="rounded"
                      size="xl"
                      className="mt-2 w-full rounded-full text-base"
                    >
                      Verify
                    </Button>
                  </BackupCodeForm.Submit>
                )}
              </div>
            </BackupCodeForm>
          )}

          {tab === "totp" ? (
            <p className="mx-auto mt-6 max-w-2xs text-center text-xs text-foreground">
              Lost access to your 2FA device? <br />
              <button
                type="button"
                onClick={() => handleTabChange("backupCode")}
                className="mt-1 text-primary hover:underline"
              >
                Enter a backup code
              </button>
            </p>
          ) : (
            <p className="mx-auto mt-6 max-w-2xs text-center text-xs text-foreground">
              Got your 2FA device? <br />
              <button
                type="button"
                onClick={() => handleTabChange("totp")}
                className="mt-1 text-primary hover:underline"
              >
                Enter a one-time password.
              </button>
            </p>
          )}

          <p className="mx-auto mt-4 text-center text-xs text-muted-foreground">
            <Link href="/auth/login" className="hover:underline">
              Back to sign in
            </Link>
          </p>
        </div>
      </div>
    </main>
  )
}

"use client"

import Image from "next/image"
import Link from "next/link"
import { Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { toast } from "sonner"

import { authClient } from "@/lib/auth-client"
import { createForm, useForm } from "@workspace/ui/components/form"
import { Input } from "@workspace/ui/components/input"
import { Button } from "@workspace/ui/components/button"

type ResetPasswordFormValues = {
  password: string
  confirmPassword: string
}

const ResetPasswordForm = createForm<ResetPasswordFormValues>()

function ResetPasswordContent() {
  const searchParams = useSearchParams()
  const token = searchParams.get("token")
  const errorParam = searchParams.get("error")
  const router = useRouter()

  const resetPasswordForm = useForm<ResetPasswordFormValues>({
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  })

  const isInvalidLink = !token || Boolean(errorParam)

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
          Reset password
        </h1>

        <div className="flex w-full flex-col">
          {isInvalidLink ? (
            <>
              <p className="mx-auto mt-4 text-center text-sm text-destructive">
                This reset link is invalid or has expired.
              </p>

              <Button
                type="button"
                variant="rounded"
                size="xl"
                className="mt-6 w-full text-base"
                onClick={() => router.push("/auth/forgot-password")}
              >
                Request new link
              </Button>
            </>
          ) : (
            <>
              <p className="mx-auto mt-4 text-center text-sm">
                Enter your new password below.
              </p>

              <ResetPasswordForm
                form={resetPasswordForm}
                onSubmit={async (d) => {
                  if (d.password !== d.confirmPassword) {
                    resetPasswordForm.setError("confirmPassword", {
                      message: "Passwords do not match",
                    })
                    return
                  }

                  await authClient.resetPassword(
                    {
                      newPassword: d.password,
                      token,
                    },
                    {
                      onSuccess: () => {
                        toast.success(
                          "Password reset successfully. Please sign in."
                        )
                        router.push("/auth/login")
                      },
                      onError: (ctx) => {
                        resetPasswordForm.setError("confirmPassword", {
                          message: ctx.error.message,
                        })
                      },
                    }
                  )
                }}
              >
                <div className="mt-6 flex flex-col gap-2">
                  <ResetPasswordForm.Item name="password">
                    <div className="flex flex-col gap-1">
                      <ResetPasswordForm.Label>
                        <span className="text-sm text-primary">
                          New password
                        </span>
                      </ResetPasswordForm.Label>

                      <ResetPasswordForm.Field
                        required
                        rules={{
                          minLength: {
                            value: 8,
                            message:
                              "Your password must be at least 8 characters long.",
                          },
                        }}
                      >
                        <Input
                          type="password"
                          autoComplete="new-password"
                          autoFocus
                          className="h-11 rounded-full bg-background!"
                        />
                      </ResetPasswordForm.Field>

                      <ResetPasswordForm.Error
                        name="password"
                        className="text-xs text-destructive"
                      />
                    </div>
                  </ResetPasswordForm.Item>

                  <ResetPasswordForm.Item name="confirmPassword">
                    <div className="flex flex-col gap-1">
                      <ResetPasswordForm.Label>
                        <span className="text-sm text-primary">
                          Confirm password
                        </span>
                      </ResetPasswordForm.Label>

                      <ResetPasswordForm.Field
                        required
                        rules={{
                          validate: (value, formValues) =>
                            value === formValues.password ||
                            "Passwords do not match",
                        }}
                      >
                        <Input
                          type="password"
                          autoComplete="new-password"
                          className="h-11 rounded-full bg-background!"
                        />
                      </ResetPasswordForm.Field>

                      <ResetPasswordForm.Error
                        name="confirmPassword"
                        className="text-xs text-destructive"
                      />
                    </div>
                  </ResetPasswordForm.Item>

                  <ResetPasswordForm.Submit asChild disableWhileSubmitting>
                    <Button
                      variant="rounded"
                      size="xl"
                      className="mt-4 w-full text-base"
                    >
                      Reset password
                    </Button>
                  </ResetPasswordForm.Submit>
                </div>
              </ResetPasswordForm>
            </>
          )}

          <p className="mx-auto mt-6 text-center text-sm font-medium text-muted-foreground">
            Remembered your password?{" "}
            <Link
              href="/auth/login"
              className="text-primary-link transition hover:text-primary-link/80"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </main>
  )
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordContent />
    </Suspense>
  )
}

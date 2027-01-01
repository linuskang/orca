"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { authClient } from "@/lib/auth-client"
import { createForm, useForm } from "@workspace/ui/components/form"
import { Input } from "@workspace/ui/components/input"
import { Button } from "@workspace/ui/components/button"

type RequestResetPasswordFormValues = {
  email: string
}

const RequestResetPasswordForm = createForm<RequestResetPasswordFormValues>()

export default function Page() {
  const router = useRouter()

  const requestResetForm = useForm<RequestResetPasswordFormValues>({
    defaultValues: {
      email: "",
    },
  })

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
          Forgot password
        </h1>

        <div className="flex w-full flex-col">
          <p className="mx-auto mt-4 text-center text-sm">
            Enter your email address and we&apos;ll send you a secure link to
            reset your password.
          </p>

          <RequestResetPasswordForm
            form={requestResetForm}
            onSubmit={async (d) => {
              await authClient.requestPasswordReset(
                {
                  email: d.email,
                  redirectTo: "/auth/reset-password",
                },
                {
                  onSuccess: () => {
                    toast.success(
                      "If an account with this email exists, a reset link has been sent."
                    )
                    router.push("/auth/login")
                  },
                  onError: (ctx) => {
                    requestResetForm.setError("email", {
                      message: ctx.error.message,
                    })
                  },
                }
              )
            }}
          >
            <div className="mt-6 flex flex-col gap-2">
              <RequestResetPasswordForm.Item name="email">
                <div className="flex flex-col gap-1">
                  <RequestResetPasswordForm.Label>
                    <span className="text-sm text-primary">Email address</span>
                  </RequestResetPasswordForm.Label>

                  <RequestResetPasswordForm.Field
                    required
                    rules={{
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: "Enter a valid email address",
                      },
                    }}
                  >
                    <Input
                      type="email"
                      autoComplete="email"
                      autoFocus
                      className="h-11 rounded-full bg-background!"
                      placeholder="you@example.com"
                    />
                  </RequestResetPasswordForm.Field>

                  <RequestResetPasswordForm.Error
                    name="email"
                    className="text-xs text-destructive"
                  />
                </div>
              </RequestResetPasswordForm.Item>

              <RequestResetPasswordForm.Submit asChild disableWhileSubmitting>
                <Button
                  variant="rounded"
                  size="xl"
                  className="mt-4 w-full text-base"
                >
                  Send reset link
                </Button>
              </RequestResetPasswordForm.Submit>
            </div>
          </RequestResetPasswordForm>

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

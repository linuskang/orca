"use client"

import { authClient } from "@/lib/auth-client"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { toast } from "sonner"

import Image from "next/image"
import Link from "next/link"

import { createForm, useForm } from "@workspace/ui/components/form"
import { Input } from "@workspace/ui/components/input"
import { Button } from "@workspace/ui/components/button"
import { Separator } from "@workspace/ui/components/separator"

import * as BrandIcons from "@/components/icons"

type LoginWithPasswordFormValues = {
  email: string
  password: string
}

const LoginWithPasswordForm = createForm<LoginWithPasswordFormValues>()

export default function Page() {
  const [isPasskeyPending, setIsPasskeyPending] = useState(false)
  const router = useRouter()

  // https://better-auth.com/docs/plugins/passkey
  useEffect(() => {
    let active = true

    async function startPasskeyAutofill() {
      if (
        typeof PublicKeyCredential === "undefined" ||
        !PublicKeyCredential.isConditionalMediationAvailable
      ) {
        return
      }

      const available =
        await PublicKeyCredential.isConditionalMediationAvailable()
      if (!available || !active) return

      await authClient.signIn.passkey({
        autoFill: true,
        fetchOptions: {
          onSuccess: () => {
            router.push("/")
          },
          onError: (ctx) => {
            console.error(ctx.error)
            toast.error(ctx.error.message)
          },
        },
      })
    }

    void startPasskeyAutofill()
    return () => {
      active = false
    }
  }, [router])

  const loginWithPasswordForm = useForm<LoginWithPasswordFormValues>({
    defaultValues: {
      email: "",
      password: "",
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
          Sign in to Orca
        </h1>

        <div className="w-full">
          <LoginWithPasswordForm
            form={loginWithPasswordForm}
            onSubmit={async (d) => {
              await authClient.signIn.email(
                {
                  email: d.email,
                  password: d.password,
                },
                {
                  onSuccess: (ctx) => {
                    const data = ctx.data as {
                      twoFactorRedirect?: boolean
                    }

                    if (data?.twoFactorRedirect) {
                      // https://better-auth.com/docs/plugins/2fa
                      router.push("/auth/2fa")
                      return
                    }

                    router.push("/")
                  },
                  onError: (ctx) => {
                    loginWithPasswordForm.setError("password", {
                      message: ctx.error.message,
                    })
                  },
                }
              )
            }}
          >
            <div className="mt-4 flex flex-col gap-2">
              <LoginWithPasswordForm.Item name="email">
                <div className="flex flex-col gap-1">
                  <LoginWithPasswordForm.Label>
                    <span className="text-sm text-primary">Email address</span>
                  </LoginWithPasswordForm.Label>

                  <LoginWithPasswordForm.Field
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
                      autoComplete="email webauthn"
                      className="h-11 rounded-full bg-background!"
                      placeholder="you@example.com"
                    />
                  </LoginWithPasswordForm.Field>

                  <LoginWithPasswordForm.Error
                    name="email"
                    className="text-xs text-destructive"
                  />
                </div>
              </LoginWithPasswordForm.Item>

              <LoginWithPasswordForm.Item name="password">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <LoginWithPasswordForm.Label>
                      <span className="text-sm text-primary">Password</span>
                    </LoginWithPasswordForm.Label>
                    <Link
                      href="/auth/forgot-password"
                      className="text-xs text-muted-foreground transition hover:text-primary hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>

                  <LoginWithPasswordForm.Field required>
                    <Input
                      type="password"
                      className="h-11 rounded-full bg-background!"
                    />
                  </LoginWithPasswordForm.Field>

                  <LoginWithPasswordForm.Error
                    name="password"
                    className="text-xs text-destructive"
                  />
                </div>
              </LoginWithPasswordForm.Item>

              <LoginWithPasswordForm.Submit asChild disableWhileSubmitting>
                <Button
                  variant="primary"
                  size="xl"
                  className="mt-4 w-full rounded-full text-base"
                >
                  Log in
                </Button>
              </LoginWithPasswordForm.Submit>

              <Button
                variant="secondary"
                size="xl"
                className="w-full rounded-full text-base"
                disabled={isPasskeyPending}
                onClick={async () => {
                  setIsPasskeyPending(true)
                  await authClient.signIn.passkey({
                    // https://better-auth.com/docs/plugins/passkey#example-usage
                    fetchOptions: {
                      onSuccess: () => {
                        router.push("/")
                      },
                      onError: (ctx) => {
                        console.error(ctx.error)
                        toast.error(ctx.error.message)
                      },
                    },
                  })
                  setIsPasskeyPending(false)
                }}
              >
                Continue with Passkey
              </Button>
            </div>
          </LoginWithPasswordForm>

          <Separator className="my-6" />

          <div className="flex flex-col gap-2">
            <Button
              variant="outline"
              size="xl"
              className="w-full gap-2 rounded-full bg-secondary-background text-base hover:bg-border! dark:hover:bg-secondary-background/80"
              onClick={async () => {
                await authClient.signIn.social({
                  provider: "google",
                  // errorCallbackURL
                  newUserCallbackURL: "/onboard",
                })
              }}
            >
              <BrandIcons.GoogleSVG />
              Continue with Google
            </Button>
            <Button
              variant="outline"
              size="xl"
              className="w-full gap-2 rounded-full bg-secondary-background text-base hover:bg-border! dark:hover:bg-secondary-background/80"
              onClick={async () => {
                await authClient.signIn.social({
                  provider: "github",
                  // errorCallbackURL
                  newUserCallbackURL: "/onboard",
                })
              }}
            >
              <BrandIcons.GithubSVG />
              Continue with Github
            </Button>
            <Button
              variant="outline"
              size="xl"
              className="w-full gap-2 rounded-full bg-secondary-background text-base hover:bg-border! dark:hover:bg-secondary-background/80"
              onClick={async () => {
                await authClient.signIn.social({
                  provider: "cloudflare",
                  // errorCallbackURL
                  newUserCallbackURL: "/onboard",
                })
              }}
            >
              <BrandIcons.CloudflareSVG />
              Continue with Cloudflare
            </Button>
          </div>

          <p className="mx-auto mt-6 max-w-2xs text-center text-xs text-muted-foreground">
            By signing in, you agree to the{" "}
            <Link href="/terms" className="underline hover:no-underline">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="underline hover:no-underline">
              Privacy Policy
            </Link>
            .
          </p>

          <p className="mx-auto mt-4 text-center text-sm font-medium text-muted-foreground">
            New to Orca?{" "}
            <Link
              href="/auth/register"
              className="text-primary-link transition hover:text-primary-link/80"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </main>
  )
}

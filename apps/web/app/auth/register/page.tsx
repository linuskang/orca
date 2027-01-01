"use client"

import { authClient } from "@/lib/auth-client"
import { useRouter } from "next/navigation"

import Image from "next/image"
import Link from "next/link"

import { createForm, useForm } from "@workspace/ui/components/form"
import { Input } from "@workspace/ui/components/input"
import { Button } from "@workspace/ui/components/button"
import { Separator } from "@workspace/ui/components/separator"

import * as BrandIcons from "@/components/icons"

type RegisterFormValues = {
  name: string
  email: string
  password: string
  confirmPassword: string
}

const RegisterForm = createForm<RegisterFormValues>()

export default function Page() {
  const router = useRouter()

  const registerForm = useForm<RegisterFormValues>({
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  })

  return (
    <main className="min-h-screen bg-secondary-background pt-20 pb-12">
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
          Create your Orca account
        </h1>

        <div className="w-full">
          <RegisterForm
            form={registerForm}
            onSubmit={async (d) => {
              if (d.password !== d.confirmPassword) {
                registerForm.setError("confirmPassword", {
                  message: "Passwords do not match",
                })
                return
              }

              await authClient.signUp.email(
                {
                  name: d.name.trim(),
                  email: d.email,
                  password: d.password,
                },
                {
                  onSuccess: () => {
                    router.push("/onboard")
                  },
                  onError: (ctx) => {
                    registerForm.setError("confirmPassword", {
                      message: ctx.error.message,
                    })
                  },
                }
              )
            }}
          >
            <div className="mt-4 flex flex-col gap-2">
              <RegisterForm.Item name="name">
                <div className="flex flex-col gap-1">
                  <RegisterForm.Label>
                    <span className="text-sm text-primary">Name</span>
                  </RegisterForm.Label>

                  <RegisterForm.Field required>
                    <Input
                      type="text"
                      autoComplete="name"
                      className="h-11 rounded-full bg-background!"
                      placeholder="Your name"
                    />
                  </RegisterForm.Field>

                  <RegisterForm.Error
                    name="name"
                    className="text-xs text-destructive"
                  />
                </div>
              </RegisterForm.Item>

              <RegisterForm.Item name="email">
                <div className="flex flex-col gap-1">
                  <RegisterForm.Label>
                    <span className="text-sm text-primary">Email address</span>
                  </RegisterForm.Label>

                  <RegisterForm.Field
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
                      className="h-11 rounded-full bg-background!"
                      placeholder="you@example.com"
                    />
                  </RegisterForm.Field>

                  <RegisterForm.Error
                    name="email"
                    className="text-xs text-destructive"
                  />
                </div>
              </RegisterForm.Item>

              <RegisterForm.Item name="password">
                <div className="flex flex-col gap-1">
                  <RegisterForm.Label>
                    <span className="text-sm text-primary">Password</span>
                  </RegisterForm.Label>

                  <RegisterForm.Field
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
                      className="h-11 rounded-full bg-background!"
                    />
                  </RegisterForm.Field>

                  <RegisterForm.Error
                    name="password"
                    className="text-xs text-destructive"
                  />
                </div>
              </RegisterForm.Item>

              <RegisterForm.Item name="confirmPassword">
                <div className="flex flex-col gap-1">
                  <RegisterForm.Label>
                    <span className="text-sm text-primary">
                      Confirm password
                    </span>
                  </RegisterForm.Label>

                  <RegisterForm.Field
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
                  </RegisterForm.Field>

                  <RegisterForm.Error
                    name="confirmPassword"
                    className="text-xs text-destructive"
                  />
                </div>
              </RegisterForm.Item>

              <RegisterForm.Submit asChild disableWhileSubmitting>
                <Button
                  variant="primary"
                  size="xl"
                  className="mt-4 w-full rounded-full text-base"
                >
                  Create account
                </Button>
              </RegisterForm.Submit>
            </div>
          </RegisterForm>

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
            By creating an account, you agree to the{" "}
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
            Already have an account?{" "}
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

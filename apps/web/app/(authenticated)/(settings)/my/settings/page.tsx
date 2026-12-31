"use client"

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@workspace/ui/components/avatar"
import { authClient } from "@/lib/auth-client"
import { cn } from "@workspace/ui/lib/utils"
import { useRef, useState } from "react"
import { useMutation } from "@tanstack/react-query"
import { useTRPC } from "@/trpc/client"
import { toast } from "sonner"
import { Camera, Loader2, CircleCheck, TriangleAlert } from "lucide-react"
import {
  Card,
  CardHeader,
  CardContent,
  CardFooter,
  CardTitle,
  CardDescription,
} from "@workspace/ui/components/card"
import { useForm } from "@workspace/ui/components/form"
import { createForm } from "@workspace/ui/components/form"
import { Input } from "@workspace/ui/components/input"

import { ALLOWED_IMAGE_TYPES, MAX_AVATAR_BYTES, fileToBase64 } from "./utils"
import { Button } from "@workspace/ui/components/button"
import { Badge } from "@workspace/ui/components/badge"

type allowedContentType = (typeof ALLOWED_IMAGE_TYPES)[number]

// Forms

// Profile
type ProfileFormValues = {
  name: string
}

// Email
type EmailFormValues = {
  newEmail: string
}

const ProfileForm = createForm<ProfileFormValues>()
const EmailForm = createForm<EmailFormValues>()

export default function Page() {
  const { data: session, refetch } = authClient.useSession()
  const trpc = useTRPC()

  // Profile image upload
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isResending, setIsResending] = useState(false)

  const uploadAvatar = useMutation(trpc.user.uploadAvatar.mutationOptions())

  const profileForm = useForm<ProfileFormValues>({
    defaultValues: {
      name: "",
    },
    values: {
      name: session?.user.name ?? "",
    },
  })

  const pendingEmail =
    session?.user.newEmail && session.user.newEmail !== session.user.email
      ? session.user.newEmail
      : null

  const emailForm = useForm<EmailFormValues>({
    defaultValues: {
      newEmail: "",
    },
    values: {
      newEmail: pendingEmail ?? "",
    },
  })

  // for the btn
  const handleUploadAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    e.target.value = ""

    if (!f) return

    // initial file checks
    if (!ALLOWED_IMAGE_TYPES.includes(f.type as allowedContentType)) {
      toast.error("We only accept PNG, JPG, WEBP, and GIF")
      return
    }

    if (f.size > MAX_AVATAR_BYTES) {
      toast.error("Max upload size is 5mb")
      return
    }

    // convert to b64, upload s3, upd user profile
    try {
      const res = await fileToBase64(f)

      const { publicUrl } = await uploadAvatar.mutateAsync({
        image: res,
        contentType: f.type as allowedContentType,
      })

      const { error } = await authClient.updateUser({
        image: publicUrl,
      })

      if (error) throw new Error("Something went wrong")

      await refetch()
      toast.success("Avatar changed!")
    } catch (err) {
      console.error("Failed to upload avatar:", err)
      toast.error(err instanceof Error ? err.message : "Something went wrong")
    }
  }

  if (!session) {
    return null
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-8">
      <h1 className="text-3xl font-semibold text-primary">Your Profile</h1>

      <div>
        <div className="flex flex-col items-center gap-8">
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="hidden"
              onChange={handleUploadAvatar}
            />

            <button
              type="button"
              disabled={uploadAvatar.isPending}
              onClick={() => fileInputRef.current?.click()}
              aria-label="Change avatar"
              className="group relative rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none"
            >
              <Avatar className="size-24 rounded-full">
                <AvatarImage
                  src={session.user.image || ""}
                  alt={`${session.user.name}'s avatar`}
                />
                <AvatarFallback className="text-2xl">
                  {session.user.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>

              <span
                className={cn(
                  "absolute inset-0 flex items-center justify-center rounded-full bg-black/20 text-white",
                  uploadAvatar.isPending
                    ? "opacity-100"
                    : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                )}
              >
                {uploadAvatar.isPending ? (
                  <Loader2 className="size-5 animate-spin" />
                ) : (
                  <Camera className="size-5" />
                )}
              </span>
            </button>
          </>

          <Card className="w-full rounded-4xl">
            <CardHeader className="border-b">
              <CardTitle>About you</CardTitle>
              <CardDescription>
                Basic information about you. This information is shown to other
                users in your teams.
              </CardDescription>
            </CardHeader>
            <ProfileForm
              form={profileForm}
              onSubmit={async (d) => {
                const { error } = await authClient.updateUser({
                  name: d.name,
                })

                if (error) {
                  toast.error(error.message)
                  return
                }

                await refetch()
                toast.success("Your profile has been updated")
              }}
            >
              <CardContent className="pb-4">
                <ProfileForm.Item name="name">
                  <div className="flex w-full items-center justify-between gap-4">
                    <div>
                      <ProfileForm.Label
                        name="name"
                        className="shrink-0 text-sm text-primary"
                      >
                        Display Name
                      </ProfileForm.Label>
                      <p className="text-xs">
                        Your publicly visible name across Orca.
                      </p>
                    </div>

                    <div className="flex flex-col gap-2">
                      <ProfileForm.Field name="name" required>
                        <Input
                          className="h-11 w-64 rounded-full bg-background!"
                          placeholder="Your name"
                        />
                      </ProfileForm.Field>

                      <ProfileForm.Error
                        name="name"
                        className="text-xs text-destructive"
                      />
                    </div>
                  </div>
                </ProfileForm.Item>
              </CardContent>
              <CardFooter className="justify-end">
                <ProfileForm.Submit disableWhileSubmitting asChild>
                  <Button variant="rounded" size="lg">
                    Save Changes
                  </Button>
                </ProfileForm.Submit>
              </CardFooter>
            </ProfileForm>
          </Card>

          <Card className="w-full gap-0 rounded-4xl py-0">
            <CardHeader className="border-b py-4">
              <CardTitle>Email address</CardTitle>
              <CardDescription>Change your email address here.</CardDescription>
            </CardHeader>
            <EmailForm
              form={emailForm}
              onSubmit={async (d) => {
                const { error } = await authClient.changeEmail({
                  newEmail: d.newEmail,
                  callbackURL: "/my/settings",
                })

                if (error) {
                  toast.error(error.message ?? "Something went wrong")
                  return
                }

                await refetch()
                toast.success(
                  "Email change requested. Please check your new email for a confirmation link."
                )
              }}
            >
              <CardContent className="divide-y divide-border px-0">
                <div className="flex w-full items-center justify-between gap-4 px-4 py-4">
                  <div>
                    <span className="shrink-0 text-sm text-primary">
                      Current Email
                    </span>
                    <p className="text-xs">
                      The email address used to sign into your account, and
                      receive notifications.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-primary">
                      {session.user.email}
                    </span>
                    <Badge variant="success">
                      <CircleCheck className="size-3.5 fill-success-foreground text-success" />
                      Verified
                    </Badge>
                  </div>
                </div>
                <div className="flex w-full items-center justify-between gap-4 px-4 py-4">
                  <div>
                    <EmailForm.Label
                      name="newEmail"
                      className="shrink-0 text-sm text-primary"
                    >
                      New Email
                    </EmailForm.Label>
                  </div>

                  <div className="flex w-64 flex-col gap-2">
                    <EmailForm.Field
                      name="newEmail"
                      required
                      rules={{
                        pattern: {
                          value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                          message: "Please enter a valid email address",
                        },
                      }}
                    >
                      <Input
                        type="email"
                        className="h-11 w-full rounded-full bg-background!"
                        placeholder="Enter new email address"
                      />
                    </EmailForm.Field>

                    {pendingEmail && (
                      <div className="flex w-full items-center gap-2.5 rounded-lg bg-warning px-3 py-2">
                        <TriangleAlert className="size-4 shrink-0 fill-warning-foreground text-warning" />
                        <p className="min-w-0 flex-1 text-xs leading-snug text-warning-foreground">
                          Pending verification for{" "}
                          <span className="block truncate font-semibold">
                            {pendingEmail}.
                          </span>
                        </p>
                        <button
                          type="button"
                          disabled={isResending}
                          onClick={async () => {
                            setIsResending(true)
                            try {
                              const { error } = await authClient.changeEmail({
                                newEmail: pendingEmail,
                                callbackURL: "/my/settings",
                              })
                              if (error) {
                                toast.error(
                                  error.message ?? "Failed to resend email"
                                )
                                return
                              }
                              toast.success("Verification email resent.")
                            } finally {
                              setIsResending(false)
                            }
                          }}
                          className="shrink-0 text-xs font-medium text-warning-foreground hover:underline disabled:opacity-50"
                        >
                          {isResending ? "Sending..." : "Resend"}
                        </button>
                      </div>
                    )}

                    <EmailForm.Error
                      name="newEmail"
                      className="text-xs text-destructive"
                    />
                  </div>
                </div>
              </CardContent>
              <CardFooter className="justify-end">
                <EmailForm.Submit disableWhileSubmitting asChild>
                  <Button variant="rounded" size="lg">
                    Save Changes
                  </Button>
                </EmailForm.Submit>
              </CardFooter>
            </EmailForm>
          </Card>
        </div>
      </div>
    </div>
  )
}

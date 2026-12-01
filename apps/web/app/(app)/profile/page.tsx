"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useMutation } from "@tanstack/react-query"
import { toast } from "sonner"
import { Laptop, Loader2 } from "lucide-react"

import { authClient } from "@/lib/auth-client"
import {
  fileToBase64,
  initial,
  isAllowedAvatarType,
  MAX_AVATAR_BYTES,
  parseUserAgent,
} from "@/lib/client-utils"
import { useTRPC } from "@/trpc/client"
import { PasskeysSection } from "@/components/profile/passkeys-section"
import { TwoFactorSection } from "@/components/profile/two-factor-section"
import { PageBreadcrumb } from "@/components/sidebar/breadcrumb"
import { createForm, useForm } from "@workspace/ui/components/form"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@workspace/ui/components/avatar"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Input } from "@workspace/ui/components/input"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { Switch } from "@workspace/ui/components/switch"

type SessionRecord = {
  id: string
  token: string
  userAgent?: string | null
  ipAddress?: string | null
  createdAt: Date | string
  updatedAt: Date | string
}

export default function ProfilePage() {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()

  React.useEffect(() => {
    if (!isPending && !session) {
      router.push("/auth/login")
    }
  }, [isPending, session, router])

  if (isPending) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-6 px-6 py-8">
        <Skeleton className="h-52 w-full rounded-xl" />
        <Skeleton className="h-44 w-full rounded-xl" />
        <Skeleton className="h-32 w-full rounded-xl" />
      </div>
    )
  }

  if (!session) {
    return null
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-8">
      <PageBreadcrumb items={[{ label: "Profile", href: "/profile" }]} />

      <div className="space-y-6">
        <Profile />
        <Password />
        <TwoFactorSection variant="card" />
        <PasskeysSection variant="card" />
        <Sessions />
        <Notifications />
      </div>
    </div>
  )
}

type ProfileFormData = {
  name: string
}

type SecurityFormData = {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

type NotificationsFormData = {
  emailNotifications: boolean
}

const SecurityForm = createForm<SecurityFormData>()
const ProfileForm = createForm<ProfileFormData>()
const NotificationsForm = createForm<NotificationsFormData>()

function Profile() {
  const { data: session } = authClient.useSession()
  const trpc = useTRPC()

  const uploadMutation = useMutation(trpc.cdn.upload.mutationOptions())

  const [avatarUrl, setAvatarUrl] = React.useState<string | undefined>(
    undefined
  )
  const [pending, setPending] = React.useState(false)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  if (!session) return null

  const displayAvatar = avatarUrl ?? session.user.image ?? undefined

  const uploadProfileImage = () => {
    fileInputRef.current?.click()
  }

  const handleAvatarChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      if (!isAllowedAvatarType(file.type)) {
        toast.error("Unsupported image format. Please use JPG, PNG, or WebP.")
        return
      }

      if (file.size > MAX_AVATAR_BYTES) {
        toast.error("Image must be smaller than 5 MB.")
        return
      }

      setPending(true)

      const image = await fileToBase64(file)
      const { publicUrl } = await uploadMutation.mutateAsync({
        image,
        contentType: file.type,
      })

      await authClient.updateUser({
        image: publicUrl,
      })

      setAvatarUrl(publicUrl)
      toast.success("Avatar updated")
    } catch (error) {
      console.error(error)
      toast.error("There was an error. Check console for more details.")
    } finally {
      setPending(false)
      event.target.value = ""
    }
  }

  const handleSubmit = async (d: ProfileFormData) => {
    const { error } = await authClient.updateUser({
      name: d.name,
    })

    if (!error) {
      toast.success("Profile updated successfully.")
    } else {
      toast.error("There was an error whilst updating your profile.")
    }
  }

  return (
    <ProfileForm
      onSubmit={handleSubmit}
      formOptions={{
        values: {
          name: session.user.name ?? "",
        },
      }}
    >
      <Card>
        <CardHeader>
          <CardTitle>Profile Details</CardTitle>
          <CardDescription>
            Manage your avatar, display name, and email.
          </CardDescription>

          <CardAction>
            <ProfileForm.Submit asChild>
              <Button type="submit" variant="default" size="sm">
                Save changes
              </Button>
            </ProfileForm.Submit>
          </CardAction>
        </CardHeader>

        <CardContent className="space-y-4">
          <div>
            <span className="text-xs text-foreground">Avatar</span>

            <div className="flex items-center gap-2">
              <Avatar className="size-10">
                <AvatarImage src={displayAvatar} alt={session.user.name} />
                <AvatarFallback className="text-sm">
                  {initial(session.user.name, session.user.email)}
                </AvatarFallback>
              </Avatar>

              <div className="space-y-1">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={handleAvatarChange}
                />

                <Button
                  type="button"
                  size="xs"
                  variant="secondary"
                  onClick={uploadProfileImage}
                  disabled={pending}
                >
                  {pending && <Loader2 className="animate-spin" />}
                  {pending ? "Uploading..." : "Upload"}
                </Button>

                <p className="text-xs text-muted-foreground">
                  Only JPG, PNG, and WebP are supported.
                </p>
              </div>
            </div>
          </div>

          <div>
            <ProfileForm.Item name="name">
              <div className="space-y-1.5">
                <ProfileForm.Label className="text-xs font-medium text-foreground">
                  Display Name
                </ProfileForm.Label>

                <ProfileForm.Field
                  required
                  rules={{
                    validate: (value) =>
                      value.trim().length > 0 || "Name cannot be empty",
                  }}
                >
                  <Input placeholder="Your name" />
                </ProfileForm.Field>
                <ProfileForm.Error className="text-xs text-destructive" />
              </div>
            </ProfileForm.Item>
          </div>
        </CardContent>
      </Card>
    </ProfileForm>
  )
}

function Password() {
  const form = useForm<SecurityFormData>()

  const { isSubmitting } = form.formState

  const handleSubmit = async (data: SecurityFormData) => {
    const { error } = await authClient.changePassword({
      currentPassword: data.currentPassword,
      newPassword: data.newPassword,
      revokeOtherSessions: true,
    })

    if (!error) {
      toast.success("Password updated successfully.")
    } else {
      toast.error(error.message)
    }

    form.reset()
  }

  return (
    <SecurityForm form={form} onSubmit={handleSubmit}>
      <Card>
        <CardHeader>
          <CardTitle>Password</CardTitle>
          <CardDescription>
            Updating your password will sign out other active sessions.
          </CardDescription>

          <CardAction>
            <SecurityForm.Submit asChild>
              <Button type="submit" variant="default" size="sm">
                {isSubmitting && <Loader2 className="animate-spin" />}
                Update password
              </Button>
            </SecurityForm.Submit>
          </CardAction>
        </CardHeader>

        <CardContent className="space-y-3">
          <SecurityForm.Item name="currentPassword">
            <div className="space-y-1.5">
              <SecurityForm.Label className="text-xs font-medium text-foreground">
                Current Password
              </SecurityForm.Label>
              <SecurityForm.Field required>
                <Input type="password" autoComplete="current-password" />
              </SecurityForm.Field>
              <SecurityForm.Error className="text-xs text-destructive" />
            </div>
          </SecurityForm.Item>

          <div className="grid gap-3 sm:grid-cols-2">
            <SecurityForm.Item name="newPassword">
              <div className="space-y-1.5">
                <SecurityForm.Label className="text-xs font-medium text-foreground">
                  New Password
                </SecurityForm.Label>
                <SecurityForm.Field
                  required
                  rules={{
                    minLength: {
                      value: 8,
                      message: "New password must be at least 8 characters",
                    },
                    deps: ["confirmPassword"],
                  }}
                >
                  <Input type="password" autoComplete="new-password" />
                </SecurityForm.Field>
                <SecurityForm.Error className="text-xs text-destructive" />
              </div>
            </SecurityForm.Item>

            <SecurityForm.Item name="confirmPassword">
              <div className="space-y-1.5">
                <SecurityForm.Label className="text-xs font-medium text-foreground">
                  Confirm Password
                </SecurityForm.Label>
                <SecurityForm.Field
                  required
                  rules={{
                    validate: (value, formValues) =>
                      value === formValues.newPassword ||
                      "Passwords do not match",
                  }}
                >
                  <Input type="password" autoComplete="new-password" />
                </SecurityForm.Field>
                <SecurityForm.Error className="text-xs text-destructive" />
              </div>
            </SecurityForm.Item>
          </div>
        </CardContent>
      </Card>
    </SecurityForm>
  )
}

function Sessions() {
  const { data: currentSession } = authClient.useSession()
  const [sessions, setSessions] = React.useState<SessionRecord[]>([])
  const [loading, setLoading] = React.useState(true)
  const [revokingToken, setRevokingToken] = React.useState<string | null>(null)
  const [revokingAll, setRevokingAll] = React.useState(false)

  React.useEffect(() => {
    let active = true

    const fetchSessions = async () => {
      const { data, error } = await authClient.listSessions()
      if (!active) return
      setLoading(false)
      if (error) {
        toast.error(error.message ?? "Failed to load sessions")
        return
      }
      setSessions((data as SessionRecord[]) ?? [])
    }

    void fetchSessions()

    return () => {
      active = false
    }
  }, [])

  const currentToken = currentSession?.session?.token
  const otherSessionsCount = sessions.filter(
    (s) => s.token !== currentToken
  ).length

  const handleRevoke = async (token: string) => {
    setRevokingToken(token)
    const { error } = await authClient.revokeSession({ token })
    setRevokingToken(null)
    if (error) {
      toast.error(error.message ?? "Failed to revoke session")
      return
    }
    setSessions((prev) => prev.filter((s) => s.token !== token))
    toast.success("Session revoked")
  }

  const handleRevokeOthers = async () => {
    setRevokingAll(true)
    const { error } = await authClient.revokeOtherSessions()
    setRevokingAll(false)
    if (error) {
      toast.error(error.message ?? "Failed to revoke sessions")
      return
    }
    setSessions((prev) => prev.filter((s) => s.token === currentToken))
    toast.success("Other sessions revoked")
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Active Sessions</CardTitle>
        <CardDescription>
          Devices currently signed into your account.
        </CardDescription>

        {otherSessionsCount > 0 && (
          <CardAction>
            <Button
              type="button"
              variant="secondary"
              size="xs"
              disabled={revokingAll}
              onClick={handleRevokeOthers}
            >
              {revokingAll && <Loader2 className="animate-spin" />}
              Sign out others
            </Button>
          </CardAction>
        )}
      </CardHeader>

      {loading ? (
        <CardContent className="space-y-2">
          <Skeleton className="h-10 w-full rounded-md" />
          <Skeleton className="h-10 w-full rounded-md" />
        </CardContent>
      ) : sessions.length > 0 ? (
        <CardContent className="divide-y divide-inner-border p-0">
          {sessions.map((item) => {
            const isCurrent = item.token === currentToken
            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 px-4 py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                    <Laptop className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-xs font-medium text-foreground">
                        {parseUserAgent(item.userAgent)}
                      </p>
                      {isCurrent && (
                        <Badge
                          variant="secondary"
                          className="h-4 px-1.5 text-[10px]"
                        >
                          Current
                        </Badge>
                      )}
                    </div>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {item.ipAddress ?? "Unknown IP"}
                    </p>
                  </div>
                </div>

                {!isCurrent && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    disabled={revokingToken === item.token}
                    onClick={() => handleRevoke(item.token)}
                  >
                    {revokingToken === item.token ? (
                      <Loader2 className="animate-spin" />
                    ) : (
                      "Revoke"
                    )}
                  </Button>
                )}
              </div>
            )
          })}
        </CardContent>
      ) : (
        <CardContent>
          <p className="text-xs text-muted-foreground">
            No active sessions found.
          </p>
        </CardContent>
      )}
    </Card>
  )
}

function Notifications() {
  const { data: session } = authClient.useSession()

  const form = useForm<NotificationsFormData>({
    values: {
      emailNotifications: session?.user.emailNotifications ?? true,
    },
  })

  if (!session) return null

  const { isSubmitting } = form.formState

  const handleSubmit = async (data: NotificationsFormData) => {
    const { error } = await authClient.updateUser({
      emailNotifications: data.emailNotifications,
    })

    if (!error) {
      toast.success("Notification preferences updated.")
    } else {
      toast.error(
        error.message ?? "There was an error whilst updating your preferences."
      )
    }
  }

  return (
    <NotificationsForm form={form} onSubmit={handleSubmit}>
      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <CardDescription>
            Choose which account notifications you receive.
          </CardDescription>

          <CardAction>
            <NotificationsForm.Submit asChild>
              <Button type="submit" variant="default" size="sm">
                {isSubmitting && <Loader2 className="animate-spin" />}
                Save changes
              </Button>
            </NotificationsForm.Submit>
          </CardAction>
        </CardHeader>

        <CardContent>
          <NotificationsForm.Item name="emailNotifications">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <NotificationsForm.Label className="text-xs font-medium text-foreground">
                  Email Notifications
                </NotificationsForm.Label>
                <p className="text-[11px] text-muted-foreground">
                  Receive emails about security alerts, password changes, and
                  account activity.
                </p>
              </div>

              <NotificationsForm.Field>
                {({ field, fieldId }) => (
                  <Switch
                    id={fieldId}
                    checked={Boolean(field.value)}
                    onCheckedChange={(checked) => field.onChange(checked)}
                  />
                )}
              </NotificationsForm.Field>
            </div>
          </NotificationsForm.Item>
        </CardContent>
      </Card>
    </NotificationsForm>
  )
}

"use client"

import * as React from "react"
import { useMutation } from "@tanstack/react-query"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

import { authClient } from "@/lib/auth-client"
import {
  ALLOWED_AVATAR_TYPES,
  fileToBase64,
  getInitial,
  isAllowedAvatarType,
  MAX_AVATAR_BYTES,
} from "@/lib/client-utils"
import { useTRPC } from "@/trpc/client"
import { createForm, useForm } from "@workspace/ui/components/form"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@workspace/ui/components/avatar"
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

type ProfileFormData = {
  name: string
}

const ProfileForm = createForm<ProfileFormData>()

export function ProfileDetailsSection({
  user,
}: {
  user: {
    name: string
    email: string
    image?: string | null
  }
}) {
  const trpc = useTRPC()
  const uploadMutation = useMutation(
    trpc.cdn.uploadAccountAvatar.mutationOptions()
  )

  const [avatarUrl, setAvatarUrl] = React.useState<string | null>(null)
  const [uploading, setUploading] = React.useState(false)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const form = useForm<ProfileFormData>({
    values: {
      name: user.name,
    },
    resetOptions: {
      keepDirtyValues: true,
    },
  })

  const { isSubmitting } = form.formState
  const displayAvatar = avatarUrl ?? user.image ?? undefined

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

      setUploading(true)

      const image = await fileToBase64(file)
      const { publicUrl } = await uploadMutation.mutateAsync({
        image,
        contentType: file.type,
      })

      const { error } = await authClient.updateUser({ image: publicUrl })
      if (error) {
        toast.error(error.message ?? "Failed to update avatar.")
        return
      }

      setAvatarUrl(publicUrl)
      toast.success("Avatar updated.")
    } catch (error) {
      console.error(error)
      toast.error("Failed to upload avatar. Please try again.")
    } finally {
      setUploading(false)
      event.target.value = ""
    }
  }

  const handleSubmit = async (data: ProfileFormData) => {
    const name = data.name.trim()
    const { error } = await authClient.updateUser({ name })

    if (error) {
      toast.error(error.message ?? "Failed to update profile.")
      return
    }

    form.reset({ name })
    toast.success("Profile updated.")
  }

  return (
    <ProfileForm form={form} onSubmit={handleSubmit}>
      <Card>
        <CardHeader>
          <CardTitle>Profile Details</CardTitle>
          <CardDescription>
            Manage your avatar and display name.
          </CardDescription>

          <CardAction>
            <ProfileForm.Submit asChild>
              <Button type="submit" size="sm">
                {isSubmitting && <Loader2 className="animate-spin" />}
                Save changes
              </Button>
            </ProfileForm.Submit>
          </CardAction>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="space-y-2">
            <span className="block text-xs font-medium text-foreground">
              Avatar
            </span>

            <div className="flex items-center gap-3">
              <Avatar size="lg">
                <AvatarImage src={displayAvatar} alt={user.name} />
                <AvatarFallback className="text-sm">
                  {getInitial(user.name)}
                </AvatarFallback>
              </Avatar>

              <div className="space-y-1">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={ALLOWED_AVATAR_TYPES.join(",")}
                  className="hidden"
                  onChange={handleAvatarChange}
                />

                <Button
                  type="button"
                  size="xs"
                  variant="secondary"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                >
                  {uploading && <Loader2 className="animate-spin" />}
                  {uploading ? "Uploading..." : "Upload"}
                </Button>

                <p className="text-[11px] text-muted-foreground">
                  JPG, PNG, or WebP up to 5 MB.
                </p>
              </div>
            </div>
          </div>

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
        </CardContent>
      </Card>
    </ProfileForm>
  )
}

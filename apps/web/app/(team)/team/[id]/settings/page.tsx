"use client"

import { useParams } from "next/navigation"
import { createForm, useForm } from "@workspace/ui/components/form"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useTRPC } from "@/trpc/client"
import { toast } from "sonner"
import {
  getInitial,
  ALLOWED_AVATAR_TYPES,
  fileToBase64,
  isAllowedAvatarType,
  MAX_AVATAR_BYTES,
} from "@/lib/client-utils"
import * as React from "react"

import { PageBreadcrumb } from "@/components/sidebar/breadcrumb"

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardAction,
} from "@workspace/ui/components/card"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import {
  Avatar,
  AvatarImage,
  AvatarFallback,
} from "@workspace/ui/components/avatar"

import { Loader2 } from "lucide-react"

export default function Page() {
  const params = useParams<{ id: string }>()

  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-8">
      <PageBreadcrumb items={[{ label: "Settings" }]} />

      <TeamProfileSettings teamId={params.id} />
    </div>
  )
}

type ProfileFormData = {
  teamName: string
  teamDescription: string
}

const ProfileForm = createForm<ProfileFormData>()

function TeamProfileSettings({ teamId }: { teamId: string }) {
  const trpc = useTRPC()
  const queryClient = useQueryClient()

  const [avatarUrl, setAvatarUrl] = React.useState<string | null>(null)
  const [uploading, setUploading] = React.useState(false)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const { data: team } = useQuery(trpc.team.get.queryOptions({ teamId }))

  const saveMutation = useMutation(
    trpc.team.edit.mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: trpc.team.get.queryKey({ teamId }),
        })
        queryClient.invalidateQueries({
          queryKey: trpc.user.listTeams.queryKey(),
        })
        toast.success("Profile updated successfully")
      },
      onError: (err) => {
        toast.error(err.message || "Failed to update profile")
      },
    })
  )

  const uploadAvatarMutation = useMutation(
    trpc.cdn.uploadTeamAvatar.mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: trpc.team.get.queryKey({ teamId }),
        })
        queryClient.invalidateQueries({
          queryKey: trpc.user.listTeams.queryKey(),
        })
      },
    })
  )

  const form = useForm<ProfileFormData>({
    values: {
      teamName: team?.name ?? "",
      teamDescription: team?.description ?? "",
    },
    resetOptions: {
      keepDirtyValues: true,
    },
  })

  const displayAvatar = avatarUrl ?? team?.image ?? undefined

  const handleSubmit = (d: ProfileFormData) => {
    const { teamName, teamDescription } = d

    if (
      teamName === (team?.name ?? "") &&
      teamDescription === (team?.description ?? "")
    ) {
      toast.error("No changes made")

      return
    }

    saveMutation.mutate({
      teamId,
      teamName: d.teamName,
      teamDescription: d.teamDescription,
    })
  }

  const handleAvatarChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const f = event.target.files?.[0]

    if (!f) return

    try {
      if (!isAllowedAvatarType(f.type)) {
        toast.error("Unsupported image format. Please use JPG, PNG, or WebP.")
        return
      }

      if (f.size > MAX_AVATAR_BYTES) {
        toast.error("Image must be smaller than 5 MB.")
        return
      }

      setUploading(true)

      const image = await fileToBase64(f)
      const { publicUrl } = await uploadAvatarMutation.mutateAsync({
        teamId,
        image,
        contentType: f.type,
      })

      setAvatarUrl(publicUrl)
      toast.success("Team avatar updated.")
    } catch (e) {
      console.error(e)
      toast.error("There was an issue. Try again later")
    } finally {
      setUploading(false)
      event.target.value = ""
    }
  }

  return (
    <ProfileForm onSubmit={handleSubmit} form={form}>
      <Card>
        <CardHeader>
          <CardTitle>Team Profile Settings</CardTitle>
          <CardDescription>
            Manage your team&apos;s profile settings. These details may be shown
            to other users in the workspace.
          </CardDescription>

          <CardAction>
            <ProfileForm.Submit asChild>
              <Button size="sm">Save Changes</Button>
            </ProfileForm.Submit>
          </CardAction>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="space-y-2">
            <span className="text-xs font-medium text-foreground">Avatar</span>

            <div className="flex items-center gap-3">
              <Avatar size="lg">
                <AvatarImage src={displayAvatar} alt={team?.name ?? "Team"} />
                <AvatarFallback className="text-sm">
                  {getInitial(team?.name ?? "?")}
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

          <ProfileForm.Item name="teamName">
            <div className="space-y-1.5">
              <ProfileForm.Label className="text-xs font-medium text-foreground">
                Team Name
              </ProfileForm.Label>
              <ProfileForm.Field required>
                <Input placeholder="Your team name..." />
              </ProfileForm.Field>
              <ProfileForm.Error className="text-xs text-destructive" />
            </div>
          </ProfileForm.Item>

          <ProfileForm.Item name="teamDescription">
            <div className="space-y-1.5">
              <ProfileForm.Label className="text-xs font-medium text-foreground">
                Team Description
              </ProfileForm.Label>
              <ProfileForm.Field>
                <Input placeholder="Describe your team..." />
              </ProfileForm.Field>
              <ProfileForm.Error className="text-xs text-destructive" />
            </div>
          </ProfileForm.Item>
        </CardContent>
      </Card>
    </ProfileForm>
  )
}

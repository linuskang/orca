"use client"

import { toast } from "sonner"
import { Loader2 } from "lucide-react"

import { authClient } from "@/lib/auth-client"
import { createForm, useForm } from "@workspace/ui/components/form"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Switch } from "@workspace/ui/components/switch"

type NotificationsFormData = {
  emailNotifications: boolean
}

const NotificationsForm = createForm<NotificationsFormData>()

export function NotificationsSection({
  emailNotifications,
}: {
  emailNotifications: boolean
}) {
  const form = useForm<NotificationsFormData>({
    values: {
      emailNotifications,
    },
    resetOptions: {
      keepDirtyValues: true,
    },
  })

  const { isSubmitting } = form.formState

  const handleSubmit = async (data: NotificationsFormData) => {
    const { error } = await authClient.updateUser({
      emailNotifications: data.emailNotifications,
    })

    if (error) {
      toast.error(error.message ?? "Failed to update notification preferences.")
      return
    }

    form.reset(data)
    toast.success("Notification preferences updated.")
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
              <Button type="submit" size="sm">
                {isSubmitting && <Loader2 className="animate-spin" />}
                Save changes
              </Button>
            </NotificationsForm.Submit>
          </CardAction>
        </CardHeader>

        <CardContent>
          <NotificationsForm.Item name="emailNotifications">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0 space-y-0.5">
                <NotificationsForm.Label className="text-xs font-medium text-foreground">
                  Email Notifications
                </NotificationsForm.Label>
                <NotificationsForm.Hint className="text-[11px] text-muted-foreground">
                  Receive emails about security alerts, password changes, and
                  account activity.
                </NotificationsForm.Hint>
              </div>

              <NotificationsForm.Field>
                {({ field, ariaProps }) => (
                  <Switch
                    {...ariaProps}
                    checked={Boolean(field.value)}
                    onCheckedChange={field.onChange}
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

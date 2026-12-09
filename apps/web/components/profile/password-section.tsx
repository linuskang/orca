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
import { Input } from "@workspace/ui/components/input"

type PasswordFormData = {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

const PasswordForm = createForm<PasswordFormData>()

export function PasswordSection() {
  const form = useForm<PasswordFormData>({
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  })

  const { isSubmitting } = form.formState

  const handleSubmit = async (data: PasswordFormData) => {
    const { error } = await authClient.changePassword({
      currentPassword: data.currentPassword,
      newPassword: data.newPassword,
      revokeOtherSessions: true,
    })

    if (error) {
      toast.error(error.message ?? "Failed to update password.")
      return
    }

    form.reset()
    toast.success("Password updated.")
  }

  return (
    <PasswordForm form={form} onSubmit={handleSubmit}>
      <Card>
        <CardHeader>
          <CardTitle>Password</CardTitle>
          <CardDescription>
            Updating your password will sign out other active sessions.
          </CardDescription>

          <CardAction>
            <PasswordForm.Submit asChild>
              <Button type="submit" size="sm">
                {isSubmitting && <Loader2 className="animate-spin" />}
                Update password
              </Button>
            </PasswordForm.Submit>
          </CardAction>
        </CardHeader>

        <CardContent className="space-y-4">
          <PasswordForm.Item name="currentPassword">
            <div className="space-y-1.5">
              <PasswordForm.Label className="text-xs font-medium text-foreground">
                Current Password
              </PasswordForm.Label>
              <PasswordForm.Field required>
                <Input type="password" autoComplete="current-password" />
              </PasswordForm.Field>
              <PasswordForm.Error className="text-xs text-destructive" />
            </div>
          </PasswordForm.Item>

          <div className="grid gap-3 sm:grid-cols-2">
            <PasswordForm.Item name="newPassword">
              <div className="space-y-1.5">
                <PasswordForm.Label className="text-xs font-medium text-foreground">
                  New Password
                </PasswordForm.Label>
                <PasswordForm.Field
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
                </PasswordForm.Field>
                <PasswordForm.Error className="text-xs text-destructive" />
              </div>
            </PasswordForm.Item>

            <PasswordForm.Item name="confirmPassword">
              <div className="space-y-1.5">
                <PasswordForm.Label className="text-xs font-medium text-foreground">
                  Confirm Password
                </PasswordForm.Label>
                <PasswordForm.Field
                  required
                  rules={{
                    validate: (value, formValues) =>
                      value === formValues.newPassword ||
                      "Passwords do not match",
                  }}
                >
                  <Input type="password" autoComplete="new-password" />
                </PasswordForm.Field>
                <PasswordForm.Error className="text-xs text-destructive" />
              </div>
            </PasswordForm.Item>
          </div>
        </CardContent>
      </Card>
    </PasswordForm>
  )
}

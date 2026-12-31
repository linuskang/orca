"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4 text-foreground" />,
        info: <InfoIcon className="size-4 text-muted-foreground" />,
        warning: <TriangleAlertIcon className="size-4 text-foreground" />,
        error: <OctagonXIcon className="size-4 text-destructive" />,
        loading: (
          <Loader2Icon className="size-4 animate-spin text-muted-foreground" />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--dropdown-border)",
          "--border-radius": "var(--radius-xl)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast:
            "cn-toast bg-popover! text-popover-foreground! border! border-dropdown-border! rounded-xl! shadow-lg! shadow-black/40! px-4! py-3! gap-2.5! text-sm!",
          title: "font-medium! text-popover-foreground!",
          description: "text-xs! text-muted-foreground!",
          actionButton:
            "bg-primary! text-primary-foreground! rounded-lg! text-xs! font-medium!",
          cancelButton:
            "bg-secondary! text-secondary-foreground! rounded-lg! text-xs! font-medium!",
          closeButton:
            "bg-popover! border-dropdown-border! text-muted-foreground! hover:text-popover-foreground!",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }

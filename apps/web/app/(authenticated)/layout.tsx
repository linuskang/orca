import { cookies, headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth } from "@workspace/auth/server"
import { SidebarProvider } from "@workspace/ui/components/sidebar"

export default async function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session) {
    redirect("/auth/login")
  }

  const cookieStore = await cookies()
  const sidebarState = cookieStore.get("sidebar_state")?.value
  const defaultOpen = sidebarState ? sidebarState === "true" : true

  return (
    <SidebarProvider defaultOpen={defaultOpen}>{children}</SidebarProvider>
  )
}

import { cookies } from "next/headers"

import { SidebarProvider } from "@workspace/ui/components/sidebar"

export default async function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const cookieStore = await cookies()
  const sidebarState = cookieStore.get("sidebar_state")?.value
  const defaultOpen = sidebarState ? sidebarState === "true" : true

  return (
    <SidebarProvider defaultOpen={defaultOpen}>{children}</SidebarProvider>
  )
}

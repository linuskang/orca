"use client"

import { AppSidebar } from "@/components/sidebar/app-sidebar"
import { accountNavigation } from "@/components/sidebar/navigation"
import { SidebarInset } from "@workspace/ui/components/sidebar"

export default function MeLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <>
      <AppSidebar navigation={accountNavigation} />
      <SidebarInset>{children}</SidebarInset>
    </>
  )
}

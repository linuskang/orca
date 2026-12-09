import { TeamSubSidebar } from "@/components/team-sidebar/team-sub-sidebar"

export default function TeamManagementLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <TeamSubSidebar />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}

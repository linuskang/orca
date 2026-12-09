export function AccessDenied() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-4">
      <h1 className="text-2xl font-semibold text-foreground">Access Denied</h1>

      <p className="text-sm text-muted-foreground">
        You do not have permission to view this page. Please contact your team
        administrator if you believe this is a mistake.
      </p>
    </div>
  )
}

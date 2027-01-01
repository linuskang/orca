import { Button } from "@workspace/ui/components/button"

export default function Page() {
  return (
    <div className="flex min-h-svh items-center justify-center p-6">
      <div className="flex max-w-md flex-col gap-4 text-center">
        <h1 className="text-3xl font-semibold">Orca</h1>
        <p className="text-muted-foreground">
          A new way to manage your homelab&apos;s docker containers,
          deployments, and more. Coming soon.
        </p>
      </div>
    </div>
  )
}

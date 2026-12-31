import { Button } from "@workspace/ui/components/button"
import { ArrowLeft } from "lucide-react"

export function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <Button
      variant="sidebarGhost"
      onClick={onClick}
      className="h-10 w-full justify-start"
    >
      <ArrowLeft className="text-muted-foreground" />
      Go back
    </Button>
  )
}

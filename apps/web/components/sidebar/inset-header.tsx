import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

export function InsetHeader({
  className,
  children,
  ...props
}: React.ComponentProps<"header">) {
  return (
    <header
      data-slot="inset-header"
      className={cn(
        "sticky top-0 z-10 flex h-12 shrink-0 items-center gap-2 border-b border-sidebar-border bg-sidebar px-4 md:peer-data-[variant=inset]:rounded-t-xl",
        className
      )}
      {...props}
    >
      {children}
    </header>
  )
}

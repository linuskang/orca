"use client"

import { toast } from "sonner"

import { Button } from "@workspace/ui/components/button"

export default function Page() {
  return <Button onClick={() => toast("Hello worldf")}>Test Sonner</Button>
}

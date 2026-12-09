"use client"

import * as React from "react"
import { useParams } from "next/navigation"
import {
  GripVertical,
  Lock,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"
import { permissions, type Permission } from "@workspace/auth/permissions"

import { PageBreadcrumb } from "@/components/sidebar/breadcrumb"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Input } from "@workspace/ui/components/input"
import { Switch } from "@workspace/ui/components/switch"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@workspace/ui/components/tabs"
import { cn } from "@workspace/ui/lib/utils"

type PlaceholderRole = {
  id: string
  name: string
  description: string
  isSystem?: boolean
  permissions: Permission[]
}

const INITIAL_ROLES: PlaceholderRole[] = [
  {
    id: "owner",
    name: "Owner",
    description:
      "Full administrative access to the team, projects, and resources.",
    isSystem: true,
    permissions: Object.keys(permissions) as Permission[],
  },
  {
    id: "admin",
    name: "Admin",
    description:
      "Manage team settings, members, projects, and infrastructure.",
    permissions: [
      "team.read",
      "team.edit",
      "team.manage",
      "team.projects.read",
      "team.projects.edit",
      "team.projects.manage",
      "team.resources.read",
      "team.resources.edit",
    ],
  },
  {
    id: "developer",
    name: "Developer",
    description:
      "Deploy and manage applications, variables, and view resources.",
    permissions: [
      "team.read",
      "team.projects.read",
      "team.projects.edit",
      "team.resources.read",
    ],
  },
  {
    id: "viewer",
    name: "Viewer",
    description:
      "Read-only access to team overview, projects, and resource metrics.",
    permissions: [
      "team.read",
      "team.projects.read",
      "team.resources.read",
    ],
  },
]

const ALL_PERMISSIONS = (
  Object.entries(permissions) as Array<
    [Permission, (typeof permissions)[Permission]]
  >
).map(([key, meta]) => ({
  key,
  name: meta.name,
  description: meta.description,
}))

export default function TeamRolesPage() {
  const params = useParams<{ id: string }>()

  const [roles, setRoles] = React.useState<PlaceholderRole[]>(INITIAL_ROLES)
  const [selectedRoleId, setSelectedRoleId] = React.useState<string>(
    INITIAL_ROLES[0]!.id
  )
  const [draft, setDraft] = React.useState<PlaceholderRole>(INITIAL_ROLES[0]!)
  const [permissionQuery, setPermissionQuery] = React.useState("")
  const [draggedRoleId, setDraggedRoleId] = React.useState<string | null>(null)
  const [dragOverRoleId, setDragOverRoleId] = React.useState<string | null>(
    null
  )

  const savedRole = React.useMemo(
    () => roles.find((r) => r.id === selectedRoleId) ?? roles[0]!,
    [roles, selectedRoleId]
  )

  React.useEffect(() => {
    setDraft(savedRole)
    setPermissionQuery("")
  }, [savedRole])

  const hasChanges = React.useMemo(() => {
    if (draft.name !== savedRole.name) return true
    if (draft.description !== savedRole.description) return true
    if (draft.permissions.length !== savedRole.permissions.length) return true
    const savedSet = new Set(savedRole.permissions)
    return draft.permissions.some((p) => !savedSet.has(p))
  }, [draft, savedRole])

  const filteredPermissions = React.useMemo(() => {
    const q = permissionQuery.trim().toLowerCase()
    if (!q) return ALL_PERMISSIONS

    return ALL_PERMISSIONS.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.key.toLowerCase().includes(q)
    )
  }, [permissionQuery])

  const handleCreateRole = () => {
    const id = `role-${Date.now()}`
    const newRole: PlaceholderRole = {
      id,
      name: "New Role",
      description: "",
      permissions: ["team.read"],
    }
    setRoles((prev) => [...prev, newRole])
    setSelectedRoleId(id)
    toast.success("Created role.")
  }

  const handleDeleteRole = () => {
    if (savedRole.isSystem) return
    const nextRoles = roles.filter((r) => r.id !== savedRole.id)
    setRoles(nextRoles)
    setSelectedRoleId(nextRoles[0]!.id)
    toast.success(`Deleted role "${savedRole.name}".`)
  }

  const moveRole = (fromIndex: number, toIndex: number) => {
    if (fromIndex <= 0 || toIndex <= 0) return
    if (fromIndex === toIndex || toIndex >= roles.length) return

    setRoles((prev) => {
      const next = [...prev]
      const [moved] = next.splice(fromIndex, 1)
      if (!moved) return prev
      next.splice(toIndex, 0, moved)
      return next
    })
  }

  const handleDragStart = (
    event: React.DragEvent<HTMLDivElement>,
    role: PlaceholderRole
  ) => {
    if (role.isSystem) {
      event.preventDefault()
      return
    }
    setDraggedRoleId(role.id)
    event.dataTransfer.effectAllowed = "move"
    event.dataTransfer.setData("text/plain", role.id)
  }

  const handleDragOver = (
    event: React.DragEvent<HTMLDivElement>,
    targetRole: PlaceholderRole
  ) => {
    if (!draggedRoleId || targetRole.isSystem || draggedRoleId === targetRole.id)
      return
    event.preventDefault()
    event.dataTransfer.dropEffect = "move"
    setDragOverRoleId(targetRole.id)
  }

  const handleDrop = (
    event: React.DragEvent<HTMLDivElement>,
    targetRole: PlaceholderRole
  ) => {
    event.preventDefault()
    if (!draggedRoleId || targetRole.isSystem || draggedRoleId === targetRole.id) {
      setDraggedRoleId(null)
      setDragOverRoleId(null)
      return
    }

    const fromIndex = roles.findIndex((r) => r.id === draggedRoleId)
    const toIndex = roles.findIndex((r) => r.id === targetRole.id)
    moveRole(fromIndex, toIndex)

    setDraggedRoleId(null)
    setDragOverRoleId(null)
  }

  const handleDragEnd = () => {
    setDraggedRoleId(null)
    setDragOverRoleId(null)
  }

  const handleTogglePermission = (key: Permission, checked: boolean) => {
    if (draft.isSystem) return
    setDraft((prev) => ({
      ...prev,
      permissions: checked
        ? Array.from(new Set([...prev.permissions, key]))
        : prev.permissions.filter((p) => p !== key),
    }))
  }

  const handleClearPermissions = () => {
    if (draft.isSystem) return
    setDraft((prev) => ({ ...prev, permissions: [] }))
  }

  const handleSave = () => {
    const trimmedName = draft.name.trim() || "Untitled Role"
    const nextRole: PlaceholderRole = { ...draft, name: trimmedName }
    setRoles((prev) => prev.map((r) => (r.id === nextRole.id ? nextRole : r)))
    setDraft(nextRole)
    toast.success(`Saved "${trimmedName}".`)
  }

  const handleReset = () => {
    setDraft(savedRole)
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-8 pb-24">
      <PageBreadcrumb
        items={[
          { label: "Team", href: `/team/${params.id}/members` },
          { label: "Roles" },
        ]}
      />

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[240px_minmax(0,1fr)]">
        {/* Left column: Role hierarchy */}
        <Card variant="stacked">
          <CardHeader className="py-2.5">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Roles
            </CardTitle>
            <CardAction>
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={handleCreateRole}
                title="Create role"
                aria-label="Create role"
              >
                <Plus className="size-3.5" />
              </Button>
            </CardAction>
          </CardHeader>

          <CardContent className="p-1.5">
            <div className="flex flex-col gap-0.5">
              {roles.map((role) => {
                const isSelected = role.id === selectedRoleId
                const isDragging = role.id === draggedRoleId
                const isDragOver = role.id === dragOverRoleId

                return (
                  <div
                    key={role.id}
                    draggable={!role.isSystem}
                    onDragStart={(e) => handleDragStart(e, role)}
                    onDragOver={(e) => handleDragOver(e, role)}
                    onDragLeave={() => {
                      if (dragOverRoleId === role.id) setDragOverRoleId(null)
                    }}
                    onDrop={(e) => handleDrop(e, role)}
                    onDragEnd={handleDragEnd}
                    className={cn(
                      "group flex h-9 items-center gap-1.5 rounded-md px-2 transition-colors",
                      isSelected
                        ? "bg-sidebar-accent text-foreground"
                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                      isDragging && "opacity-40",
                      isDragOver && "ring-1 ring-primary"
                    )}
                  >
                    <div
                      className={cn(
                        "flex size-4 shrink-0 items-center justify-center text-muted-foreground/60",
                        !role.isSystem &&
                          "cursor-grab active:cursor-grabbing group-hover:text-muted-foreground"
                      )}
                    >
                      {role.isSystem ? (
                        <Lock className="size-3" />
                      ) : (
                        <GripVertical className="size-3.5" />
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedRoleId(role.id)}
                      className={cn(
                        "flex min-w-0 flex-1 items-center text-left text-[13px]",
                        isSelected && "font-medium"
                      )}
                    >
                      <span className="truncate">{role.name}</span>
                    </button>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Right column: Role editor */}
        <Card variant="stacked">
          <CardHeader className="py-2.5">
            <CardTitle>{draft.name || "Untitled Role"}</CardTitle>
            {!draft.isSystem && (
              <CardAction>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  onClick={handleDeleteRole}
                  aria-label="Delete role"
                  title="Delete role"
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </CardAction>
            )}
          </CardHeader>

          <CardContent className="p-0">
            <Tabs defaultValue="display" className="gap-0">
              <div className="border-b border-inner-border px-4">
                <TabsList variant="line" className="h-10 gap-4 p-0">
                  <TabsTrigger
                    value="display"
                    className="h-full rounded-none px-0.5 text-xs after:bottom-0!"
                  >
                    Display
                  </TabsTrigger>
                  <TabsTrigger
                    value="permissions"
                    className="h-full rounded-none px-0.5 text-xs after:bottom-0!"
                  >
                    Permissions
                  </TabsTrigger>
                </TabsList>
              </div>

              {/* Display Tab */}
              <TabsContent value="display" className="space-y-4 p-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="role-name"
                    className="block text-xs font-medium text-foreground"
                  >
                    Role Name
                  </label>
                  <Input
                    id="role-name"
                    value={draft.name}
                    disabled={draft.isSystem}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="e.g. Developer"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="role-description"
                    className="block text-xs font-medium text-foreground"
                  >
                    Description
                  </label>
                  <Input
                    id="role-description"
                    value={draft.description}
                    disabled={draft.isSystem}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    placeholder="Describe what members with this role can do."
                  />
                </div>
              </TabsContent>

              {/* Permissions Tab */}
              <TabsContent value="permissions" className="space-y-4 p-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={permissionQuery}
                      onChange={(e) => setPermissionQuery(e.target.value)}
                      placeholder="Search permissions"
                      className="pl-8"
                    />
                  </div>
                  {!draft.isSystem && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleClearPermissions}
                      disabled={draft.permissions.length === 0}
                      className="text-xs text-muted-foreground"
                    >
                      Clear permissions
                    </Button>
                  )}
                </div>

                {filteredPermissions.length === 0 ? (
                  <p className="py-8 text-center text-xs text-muted-foreground">
                    No permissions match &ldquo;{permissionQuery}&rdquo;.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {filteredPermissions.map((item) => {
                      const checked =
                        draft.isSystem || draft.permissions.includes(item.key)

                      return (
                        <div
                          key={item.key}
                          className="flex items-start justify-between gap-4"
                        >
                          <div className="min-w-0 space-y-0.5">
                            <p className="text-[13px] font-medium text-foreground">
                              {item.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {item.description}
                            </p>
                          </div>

                          <Switch
                            size="md"
                            checked={checked}
                            disabled={draft.isSystem}
                            onCheckedChange={(val) =>
                              handleTogglePermission(item.key, val)
                            }
                            aria-label={item.name}
                            className="mt-0.5"
                          />
                        </div>
                      )
                    })}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Unsaved changes floating bar */}
      {hasChanges && (
        <div className="fixed inset-x-0 bottom-5 z-30 flex justify-center px-4">
          <div className="flex w-full max-w-xl items-center justify-between gap-4 rounded-xl border border-border bg-popover px-4 py-2.5 shadow-lg">
            <p className="text-xs font-medium text-foreground">
              You have unsaved changes.
            </p>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={handleReset}>
                <RotateCcw className="size-3.5" />
                Reset
              </Button>
              <Button size="sm" onClick={handleSave}>
                Save Changes
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

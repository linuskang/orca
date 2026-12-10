/**
 * This file governs all permissions available to team members.
 * Each permission represents an individual capability that can
 * be assigned to a team role.
 */

export type PermissionDefinition = {
  // Display name shown in the role editor
  name: string

  // Description shown to users about what the role can do
  description: string

  // Used to group permissions in the role editor
  category: string

  // Implied permissions that are auto granted. e.g. team.members.remove implies team.members.view
  implies?: readonly string[]
}

export const permissions = {
  // Advanced Permissions
  "team.admin": {
    name: "Administrator",
    description:
      "Members with this permission will have every permission and will also bypass existing permission checks. This is equivalent to giving a member owner permissions and is a dangerous permission to grant. Use with caution.",
    category: "Advanced Permissions",
  },

  // Invitations
  "team.members.invites.view": {
    name: "View Invites",
    description: "Allows members to view pending invites for the team.",
    category: "General Team Management",
  },
  "team.members.invites.create": {
    name: "Invite Members",
    description: "Allows members to invite new users to the team.",
    category: "General Team Management",
    implies: ["team.members.invites.view"],
  },
  "team.members.invites.revoke": {
    name: "Revoke Invites",
    description:
      "Allows members to revoke pending user invitations to the team.",
    category: "General Team Management",
    implies: ["team.members.invites.view"],
  },

  // Team Members
  "team.members.view": {
    name: "View Members",
    description: "Allows members to view all team members.",
    category: "General Team Management",
  },
  "team.members.manage": {
    name: "Manage Members",
    description:
      "Allows members to edit team member roles and permissions, as well as removing members from the team.",
    category: "General Team Management",
    implies: ["team.members.view"],
  },

  // Team Roles
  "team.roles.view": {
    name: "View Roles",
    description:
      "Allows members to view all team roles and their respective permissions.",
    category: "General Team Management",
  },
  "team.roles.manage": {
    name: "Manage Roles",
    description:
      "Allows members to create, edit, and remove team roles, including modifying role permissions.",
    category: "General Team Management",
    implies: ["team.roles.view"],
  },

  // Team Settings
  "team.settings.manage": {
    name: "Manage Team",
    description:
      "Allows members to edit team settings, including the team name, logo, and description.",
    category: "General Team Management",
  },

  // Team Audit Logs
  "team.auditlogs.view": {
    name: "View Audit Logs",
    description:
      "Allows members to view the team audit logs, which tracks all actions performed by team members.",
    category: "General Team Management",
  },
} as const satisfies Record<string, PermissionDefinition>

export type Permission = keyof typeof permissions

export type PermissionCategory = (typeof permissions)[Permission]["category"]

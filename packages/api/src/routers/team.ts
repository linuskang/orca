import { z } from "zod"
import { createTRPCRouter, protectedProcedure } from "../trpc"
import { TRPCError } from "@trpc/server"
import { generateHash } from "../utilities/hash"
import { randomBytes } from "crypto"
import { sendEmail } from "@workspace/auth/utilities/email"
import { TeamInviteEmail } from "@workspace/auth/emailTemplates/teamInvite"
import { env } from "@workspace/env"
import { requirePermission } from "../utilities/requirePermission"

export const teamRouter = createTRPCRouter({
  get: protectedProcedure
    .input(z.object({ teamId: z.string() }))
    .query(async ({ ctx, input }) => {
      await requirePermission(input.teamId, ctx.session.user.id)

      return await ctx.prisma.team.findUnique({
        where: {
          id: input.teamId,
        },
        select: {
          name: true,
          description: true,
          image: true,
          createdAt: true,
          id: true,
        },
      })
    }),

  create: protectedProcedure
    .input(z.object({ name: z.string().min(1).max(25) }))
    .mutation(async ({ ctx, input }) => {
      return await ctx.prisma.$transaction(async (tx) => {
        const team = await tx.team.create({
          data: {
            name: input.name,
            ownerId: ctx.session.user.id,
          },
        })

        const ownerRole = await tx.teamRole.create({
          data: {
            teamId: team.id,
            name: "Owner",
            permissions: {
              create: {
                permission: "team.admin",
              },
            },
            position: 255,
            description:
              "The default role for the team owner. This role cannot be modified or deleted.",
          },
        })

        await tx.teamMember.create({
          data: {
            teamId: team.id,
            userId: ctx.session.user.id,
            roleId: ownerRole.id,
          },
        })

        return team
      })
    }),

  edit: protectedProcedure
    .input(
      z.object({
        teamId: z.string(),
        teamName: z.string().min(1).max(32),
        teamDescription: z.string().max(255).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await requirePermission(
        input.teamId,
        ctx.session.user.id,
        "team.settings.manage"
      )

      const res = await ctx.prisma.team.update({
        where: {
          id: input.teamId,
        },
        data: {
          name: input.teamName,
          description: input.teamDescription,
        },
      })

      if (!res) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
        })
      }

      await ctx.prisma.auditLog.create({
        data: {
          teamId: input.teamId,
          actorId: ctx.session.user.id,
          description: `Changed name to ${input.teamName} and description to ${input.teamDescription}`,
        },
      })

      return res
    }),

  viewInvites: protectedProcedure
    .input(
      z.object({
        teamId: z.string(),
      })
    )
    .query(async ({ ctx, input }) => {
      await requirePermission(
        input.teamId,
        ctx.session.user.id,
        "team.members.invites.view"
      )

      return await ctx.prisma.teamInvitation.findMany({
        where: {
          teamId: input.teamId,
          acceptedAt: null,
          expiresAt: {
            gt: new Date(),
          },
        },
        select: {
          id: true,
          email: true,
          invitedBy: {
            select: {
              name: true,
              image: true,
            },
          },
          expiresAt: true,
          createdAt: true,
          role: {
            select: {
              name: true,
            },
          },
        },
      })
    }),

  revokeInvite: protectedProcedure
    .input(
      z.object({
        teamId: z.string(),
        inviteId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await requirePermission(
        input.teamId,
        ctx.session.user.id,
        "team.members.invites.revoke"
      )

      const res = await ctx.prisma.teamInvitation
        .delete({
          where: {
            id: input.inviteId,
            teamId: input.teamId,
            acceptedAt: null,
            expiresAt: {
              gt: new Date(),
            },
          },
          select: {
            id: true,
            email: true,
          },
        })
        .catch((e) => {
          if (e.code === "P2025") {
            throw new TRPCError({
              code: "NOT_FOUND",
              message:
                "Invitation ID not found, it may have already been revoked or accepted.",
            })
          }
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
          })
        })

      await ctx.prisma.auditLog.create({
        data: {
          teamId: input.teamId,
          actorId: ctx.session.user.id,
          description: `Revoked pending invitation for ${res.email}`,
        },
      })

      return res
    }),

  inviteMember: protectedProcedure
    .input(
      z.object({
        teamId: z.string(),
        email: z.email(),
        roleId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // check if the team exists
      const t = await ctx.prisma.team.findUnique({
        where: {
          id: input.teamId,
        },
      })

      if (!t) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Team not found",
        })
      }

      await requirePermission(
        input.teamId,
        ctx.session.user.id,
        "team.members.invites.create"
      )

      const email = input.email.trim().toLowerCase()

      const existingUser = await ctx.prisma.user.findUnique({
        where: {
          email,
        },
      })

      if (existingUser) {
        const existingMember = await ctx.prisma.teamMember.findUnique({
          where: {
            teamId_userId: {
              teamId: input.teamId,
              userId: existingUser.id,
            },
          },
        })

        if (existingMember) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "This user is already a member of this team",
          })
        }
      }

      const existingInvitation = await ctx.prisma.teamInvitation.findUnique({
        where: {
          teamId_email: {
            teamId: input.teamId,
            email,
          },
        },
      })

      if (existingInvitation) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "There is already an existing invitation for this email.",
        })
      }

      // Check if the role exists
      const role = await ctx.prisma.teamRole.findUnique({
        where: {
          id_teamId: {
            id: input.roleId,
            teamId: input.teamId,
          },
        },
      })

      if (!role) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "roleId not found in the team",
        })
      }

      const invitationToken = randomBytes(32).toString("hex")

      const res = await ctx.prisma.teamInvitation.create({
        data: {
          teamId: input.teamId,
          email,
          roleId: input.roleId,
          token: generateHash(invitationToken),
          expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // team invitation exppires in 14 days
          invitedByUserId: ctx.session.user.id,
        },
      })

      if (!res) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message:
            "Something went wrong when creating the team invitation. Please try again later.",
        })
      }

      // send invitation email

      await sendEmail(
        email,
        `(Orca) You've been invited to join ${t.name}`,
        TeamInviteEmail({
          teamName: t.name,
          roleName: role.name,
          invitedByEmail: ctx.session.user.email,
          email,
          invitationLink: `${env.APP_URL}`,
        })
      )
    }),

  viewMembers: protectedProcedure
    .input(z.object({ teamId: z.string() }))
    .query(async ({ ctx, input }) => {
      await requirePermission(
        input.teamId,
        ctx.session.user.id,
        "team.members.view"
      )

      return await ctx.prisma.teamMember.findMany({
        where: {
          teamId: input.teamId,
        },
        select: {
          createdAt: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          },
          role: {
            select: {
              name: true,
            },
          },
        },
      })
    }),

  editMemberRole: protectedProcedure
    .input(
      z.object({
        teamId: z.string(),
        userId: z.string(),
        roleId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await requirePermission(
        input.teamId,
        ctx.session.user.id,
        "team.members.manage"
      )

      const member = await ctx.prisma.teamMember.findUnique({
        where: {
          teamId_userId: {
            teamId: input.teamId,
            userId: input.userId,
          },
        },
      })

      if (!member) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "This user does not exist in the team",
        })
      }

      const role = await ctx.prisma.teamRole.findUnique({
        where: {
          teamId: input.teamId,
          id: input.roleId,
        },
      })

      if (!role) {
        return new TRPCError({
          code: "NOT_FOUND",
          message: "Role not found in the team",
        })
      }

      const res = await ctx.prisma.teamMember.update({
        where: {
          teamId_userId: {
            teamId: input.teamId,
            userId: input.userId,
          },
        },
        data: {
          roleId: input.roleId,
        },
        select: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          },
          role: {
            select: {
              name: true,
            },
          },
        },
      })

      await ctx.prisma.auditLog.create({
        data: {
          teamId: input.teamId,
          actorId: ctx.session.user.id,
          description: `Modified role for ${res.user.name} (${res.user.email}) from ${role.name} to ${res.role.name}`,
        },
      })

      return res
    }),

  removeMember: protectedProcedure
    .input(
      z.object({
        teamId: z.string(),
        userId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await requirePermission(
        input.teamId,
        ctx.session.user.id,
        "team.members.manage"
      )

      const member = await ctx.prisma.teamMember.findUnique({
        where: {
          teamId_userId: {
            teamId: input.teamId,
            userId: input.userId,
          },
        },
      })

      if (!member) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "This user does not exist in the team",
        })
      }

      const res = await ctx.prisma.teamMember.delete({
        where: {
          teamId_userId: {
            teamId: input.teamId,
            userId: input.userId,
          },
        },
        select: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          },
          role: {
            select: {
              name: true,
            },
          },
        },
      })

      await ctx.prisma.auditLog.create({
        data: {
          teamId: input.teamId,
          actorId: ctx.session.user.id,
          description: `Removed ${res.user.name} (${res.user.email}) from the team`,
          metadata: res,
        },
      })

      return res
    }),
})

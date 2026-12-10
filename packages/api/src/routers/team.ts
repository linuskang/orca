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
  list: protectedProcedure.query(async ({ ctx }) => {
    return await ctx.prisma.team.findMany({
      where: {
        members: {
          some: {
            userId: ctx.session.user.id,
          },
        },
      },
      include: {
        members: {
          where: {
            userId: ctx.session.user.id,
          },
          include: {
            role: {
              select: {
                name: true,
                permissions: {
                  select: {
                    permission: true,
                  },
                },
              },
            },
          },
        },
        _count: {
          select: {
            members: true,
          },
        },
      },
    })
  }),
  invite: protectedProcedure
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
})

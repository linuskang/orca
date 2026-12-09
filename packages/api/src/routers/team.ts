import { z } from "zod"
import { ownerPermissions } from "@workspace/auth/permissions"
import { createTRPCRouter, protectedProcedure } from "../trpc"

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
              create: ownerPermissions.map((permission) => ({
                permission,
              })),
            },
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
})

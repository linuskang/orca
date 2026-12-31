import { z } from "zod"
import { createTRPCRouter, protectedProcedure, publicProcedure } from "../trpc"
import { deleteObject, uploadObject } from "@workspace/s3"
import { env } from "@workspace/env"
import { TRPCError } from "@trpc/server"

const MAX_AVATAR_BYTES = 5 * 1024 * 1024

export const userRouter = createTRPCRouter({
  me: protectedProcedure.query(({ ctx }) => {
    return ctx.session.user
  }),
  uploadAvatar: protectedProcedure
    .input(
      z.object({
        image: z.string().min(1),
        contentType: z.enum([
          "image/png",
          "image/jpeg",
          "image/webp",
          "image/gif",
        ]),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const key = `${ctx.session.user.id}/avatar/${crypto.randomUUID()}`

      const buffer = Buffer.from(input.image, "base64")

      if (buffer.length === 0) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Image data is empty.",
        })
      }

      if (buffer.length > MAX_AVATAR_BYTES) {
        throw new TRPCError({
          code: "PAYLOAD_TOO_LARGE",
          message: "Image must be smaller than 5 MB.",
        })
      }

      try {
        await uploadObject({
          bucket: "public",
          key,
          body: buffer,
          contentType: input.contentType,
        })
      } catch (err) {
        console.error(err)
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message:
            err instanceof Error ? err.message : "Failed to upload avatar.",
          cause: err,
        })
      }

      const publicBaseUrl = env.S3_PUBLIC_URL.replace(/\/+$/, "")

      return {
        publicUrl: `${publicBaseUrl}/${key}`,
      }
    }),
  byId: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      return ctx.prisma.user.findUnique({ where: { id: input.id } })
    }),
  listTeams: protectedProcedure.query(async ({ ctx }) => {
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

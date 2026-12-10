import { z } from "zod"
import { TRPCError } from "@trpc/server"
import { deleteObject, uploadObject } from "@workspace/s3"
import { env } from "@workspace/env"
import { createTRPCRouter, protectedProcedure, adminProcedure } from "../trpc"
import { requirePermission } from "../utilities/requirePermission"

const MAX_AVATAR_BYTES = 5 * 1024 * 1024

export const cdnRouter = createTRPCRouter({
  uploadAccountAvatar: protectedProcedure
    .input(
      z.object({
        image: z.string().min(1),
        contentType: z.enum(["image/png", "image/jpeg", "image/webp"]),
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

      await uploadObject({
        bucket: "public",
        key,
        body: buffer,
        contentType: input.contentType,
      })

      const publicBaseUrl = env.S3_PUBLIC_URL.replace(/\/+$/, "")

      return {
        publicUrl: `${publicBaseUrl}/${key}`,
      }
    }),
  uploadTeamAvatar: protectedProcedure
    .input(
      z.object({
        teamId: z.string(),
        image: z.string().min(1),
        contentType: z.enum(["image/png", "image/jpeg", "image/webp"]),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await requirePermission(
        input.teamId,
        ctx.session.user.id,
        "team.settings.manage"
      )

      const key = `${input.teamId}/avatar/${crypto.randomUUID()}`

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

      await uploadObject({
        bucket: "public",
        key,
        body: buffer,
        contentType: input.contentType,
      })

      const publicBaseUrl = env.S3_PUBLIC_URL.replace(/\/+$/, "")
      const publicUrl = `${publicBaseUrl}/${key}`

      await ctx.prisma.team.update({
        where: {
          id: input.teamId,
        },
        data: {
          image: publicUrl,
        },
      })

      await ctx.prisma.auditLog.create({
        data: {
          teamId: input.teamId,
          actorId: ctx.session.user.id,
          description: "Updated team avatar",
          metadata: {
            newAvatarUrl: publicUrl,
          },
        },
      })

      return {
        publicUrl,
      }
    }),
  delete: adminProcedure
    .input(
      z.object({
        bucket: z.enum(["public", "private"]),
        key: z.string().min(1).max(1024),
      })
    )
    .mutation(async ({ input }) => {
      await deleteObject({
        bucket: input.bucket,
        key: input.key,
      })
    }),
})

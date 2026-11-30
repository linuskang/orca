import { z } from "zod";
import { createTRPCRouter, protectedProcedure, adminProcedure } from "../trpc";
import { createUploadUrl, deleteObject } from "@workspace/s3";

export const cdnRouter = createTRPCRouter({
  upload: protectedProcedure
    .input(
      z.object({
        contentType: z.enum([
          "image/png",
          "image/jpeg",
          "image/webp",
        ])
      })
    )
    .mutation(async ({ ctx, input }) => {
      const key = `/${ctx.session.user.id}/avatar/${crypto.randomUUID()}`

      const url = await createUploadUrl({
        bucket: "public",
        key,
        contentType: input.contentType,
      })

      return { key, url }
    }),
  delete: adminProcedure
    .input(
      z.object({
        bucket: z
          .enum(["public", "private"]),
        key: z
          .string()
          .min(1)
          .max(1024)
      })
    )
    .mutation(async ({ input }) => {
      await deleteObject({
        bucket: input.bucket,
        key: input.key
      })
    })
})
import { PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3"

import { cdn } from "./client"
import { env } from "@workspace/env"

export async function uploadObject({
  bucket,
  key,
  body,
  contentType,
}: {
  bucket: "public" | "private"
  key: string
  body: Buffer
  contentType: string
}) {
  return cdn.send(
    new PutObjectCommand({
      Bucket:
        bucket === "public" ? env.S3_PUBLIC_BUCKET : env.S3_PRIVATE_BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType,
    })
  )
}
export async function deleteObject({ bucket, key }: { bucket: "public" | "private"; key: string; }) {
  return cdn.send(
    new DeleteObjectCommand({
      Bucket:
        bucket === "public"
          ? env.S3_PUBLIC_BUCKET
          : env.S3_PRIVATE_BUCKET,
      Key: key
    })
  )
}

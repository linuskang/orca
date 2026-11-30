import { PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3"
import { getSignedUrl} from "@aws-sdk/s3-request-presigner";

import { cdn } from "./client";
import { env } from "@workspace/env";

export async function createUploadUrl({
  bucket, key, contentType,
                                      }: {
  bucket: "public" | "private"
  key: string
  contentType: string
}) {
  const c = new PutObjectCommand({
    Bucket:
      bucket === "public"
        ? env.S3_PUBLIC_BUCKET
        : env.S3_PRIVATE_BUCKET,
    Key: key,
    ContentType: contentType
  })

  return getSignedUrl(cdn, c, {
    expiresIn: 60
  })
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

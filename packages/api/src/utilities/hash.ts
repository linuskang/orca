import { createHmac } from "crypto"
import { env } from "@workspace/env"

const secret = env.SECRET_GENERATION_KEY

export function generateHash(token: string): string {
  return createHmac("sha256", secret).update(token).digest("hex")
}

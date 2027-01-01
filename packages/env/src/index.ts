import { config as loadDotenv } from "dotenv"
import path from "node:path"
import { createEnv } from "@t3-oss/env-core"
import * as z from "zod"

// Load the shared .env file at the root of the monorepo. Resolved relative to
// the current working directory (each consumer runs from its own package dir,
// two levels below the repo root), so bundlers don't try to bundle the file.
loadDotenv({
  path: path.resolve(process.cwd(), "../../.env"),
})

// As per https://env.t3.gg/docs/core
export const env = createEnv({
  server: {
    DATABASE_URL: z.url(),
    BETTER_AUTH_SECRET: z.string().min(32),
    BETTER_AUTH_URL: z.url().default("http://localhost:3000"),
    PASSKEY_RP_ID: z.string().min(1).optional(),
    PASSKEY_ORIGIN: z.url().optional(),
    RESEND_API_KEY: z.string(),
    RESEND_FROM_EMAIL: z.email(),
    S3_REGION: z.string(),
    S3_ENDPOINT: z.url(),
    S3_PUBLIC_BUCKET: z.string(),
    S3_PUBLIC_URL: z.string(),
    S3_PRIVATE_BUCKET: z.string(),
    S3_ACCESS_KEY: z.string(),
    S3_SECRET_KEY: z.string(),
    SECRET_GENERATION_KEY: z.string().min(32),
    APP_URL: z.url(),
    GITHUB_CLIENT_ID: z.string(),
    GITHUB_CLIENT_SECRET: z.string(),
    GOOGLE_CLIENT_ID: z.string(),
    GOOGLE_CLIENT_SECRET: z.string(),
    CLOUDFLARE_CLIENT_ID: z.string(),
    CLOUDFLARE_CLIENT_SECRET: z.string(),
  },

  /**
   * The prefix that client-side variables must have. This is enforced both at
   * a type-level and at runtime.
   */
  clientPrefix: "NEXT_PUBLIC_",

  client: {},

  /**
   * What object holds the environment variables at runtime.
   */
  runtimeEnv: process.env,

  /**
   * Treat empty strings as undefined so defaults can apply.
   */
  emptyStringAsUndefined: true,

  /**
   * Skip validation during CI / when explicitly requested, so builds don't
   * require real secret values.
   */
  skipValidation:
    process.env.SKIP_ENV_VALIDATION === "1" ||
    process.env.SKIP_ENV_VALIDATION === "true",
})

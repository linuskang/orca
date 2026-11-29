import { betterAuth } from "better-auth"
import { prismaAdapter } from "better-auth/adapters/prisma"
import { admin, twoFactor } from "better-auth/plugins"
import { getAuthenticatorName, passkey } from "@better-auth/passkey"
import { prisma } from "@workspace/db"
import { env } from "@workspace/env"
import { Resend } from "resend"

// Emails
import { ResetPasswordEmail } from "./emailTemplates/resetPassword";

import type { ReactElement } from "react";

function parseUserAgent(ua?: string | null): string {
  if (!ua) return "Unknown device";

  let browser = "Unknown browser";
  if (ua.includes("Firefox/")) browser = "Firefox";
  else if (ua.includes("Edg/")) browser = "Microsoft Edge";
  else if (ua.includes("Chrome/")) browser = "Chrome";
  else if (ua.includes("Safari/")) browser = "Safari";

  let os = "Unknown OS";
  if (ua.includes("Mac OS X") || ua.includes("Macintosh")) os = "macOS";
  else if (ua.includes("Windows")) os = "Windows";
  else if (ua.includes("Android")) os = "Android";
  else if (ua.includes("iPhone") || ua.includes("iPad")) os = "iOS";
  else if (ua.includes("Linux")) os = "Linux";

  return `${browser} on ${os}`;
}

export async function sendEmail(to: string, subject: string, email: ReactElement) {
  const apiKey = env.RESEND_API_KEY

  if (!apiKey) {
    throw new Error("Resend has not been configured, therefore this email cannot be sent.")
  }

  const resend = new Resend(env.RESEND_API_KEY)

  await resend.emails.send({
    from: env.RESEND_FROM_EMAIL,
    to,
    subject,
    react: email
  })
}

const resend = env.RESEND_API_KEY ? new Resend(env.RESEND_API_KEY) : null

function resolvePasskeyConfig() {
  const fallbackUrl = "http://localhost:3000"
  let parsedUrl: URL
  try {
    parsedUrl = new URL(env.BETTER_AUTH_URL || fallbackUrl)
  } catch {
    parsedUrl = new URL(fallbackUrl)
  }

  return {
    rpID: env.PASSKEY_RP_ID ?? parsedUrl.hostname,
    rpName: "Orca",
    origin: env.PASSKEY_ORIGIN ?? parsedUrl.origin,
  }
}

export const auth = betterAuth({
  appName: "Orca",

  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),

  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,

  emailAndPassword: {
    enabled: true,
    sendResetPassword: async ({ user, url }, request) => {
      const ip =
        request?.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
        request?.headers.get("x-real-ip") ||
        "Unknown IP";

      const userAgent = request?.headers.get("user-agent");
      const device = parseUserAgent(userAgent);

      await sendEmail(
        user.email,
        "(Orca) Reset your account password",
        ResetPasswordEmail({
          url,
          name: user.name,
          device,
          ip,
        })
      );
    },
    onPasswordReset: async ({ user }) => {
      if (!resend) {
        console.warn("RESEND_API_KEY is not set")
        return
      }

      await resend.emails.send({
        from: env.RESEND_FROM_EMAIL,
        to: user.email,
        subject: "(Orca) Your password has been reset",
        html: `
          <p>Hi ${user.name},</p>
          <p>Your password has been successfully reset.</p>
          <p>If you did not perform this action, please contact support immediately.</p>
        `,
      })
    },
  },

  plugins: [
    admin(),
    twoFactor({
      issuer: "Orca",
    }),
    passkey({
      ...resolvePasskeyConfig(),
      registration: {
        afterVerification: ({ verification }) => {
          const detectedName = getAuthenticatorName(
            verification.registrationInfo?.aaguid
          )
          return detectedName ? { name: detectedName } : undefined
        },
      },
    }),
  ],

  advanced: {
    database: {
      joins: true,
    },
  },
})

export type Auth = typeof auth

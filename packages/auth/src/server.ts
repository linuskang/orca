import { betterAuth } from "better-auth"
import { prismaAdapter } from "better-auth/adapters/prisma"
import { admin, twoFactor } from "better-auth/plugins"
import { getAuthenticatorName, passkey } from "@better-auth/passkey"
import { prisma } from "@workspace/db"
import { env } from "@workspace/env"

import { sendEmail } from "./utilities/email"
import { parseUserAgent } from "./utilities/user-agent"

// Email Templates
import { ResetPasswordEmail } from "./emailTemplates/resetPassword"
import { SuccessfulPasswordResetEmail } from "./emailTemplates/successfulPasswordReset"
import { ConfirmNewEmail } from "./emailTemplates/confirmNewEmail"
import { EmailChangedEmail } from "./emailTemplates/emailChanged"

export const auth = betterAuth({
  appName: "Orca",

  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),

  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,

  user: {
    changeEmail: {
      enabled: true,
    },
    additionalFields: {
      emailNotifications: {
        type: "boolean",
        defaultValue: true,
        required: false,
        input: true,
      },
      newEmail: {
        type: "string",
        required: false,
        input: false,
      },
    },
  },

  emailAndPassword: {
    enabled: true,
    sendResetPassword: async ({ user, url }, request) => {
      const ip =
        request?.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || // cloudflare
        request?.headers.get("x-real-ip") || // nginx
        "Unknown"

      const userAgent = request?.headers.get("user-agent")
      const device = parseUserAgent(userAgent)

      await sendEmail(
        user.email,
        "(Orca) Reset your account password",
        ResetPasswordEmail({
          url,
          name: user.name,
          device,
          ip,
        })
      )
    },
    onPasswordReset: async ({ user }, request) => {
      const ip =
        request?.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || // cloudflare
        request?.headers.get("x-real-ip") || // nginx
        "Unknown"

      const userAgent = request?.headers.get("user-agent")
      const device = parseUserAgent(userAgent)
      await sendEmail(
        user.email,
        "(Orca) Your account password has been reset",
        SuccessfulPasswordResetEmail({
          name: user.name,
          device,
          ip,
        })
      )
    },
  },

  emailVerification: {
    sendVerificationEmail: async ({ user, url }) => {
      await prisma.user.update({
        where: {
          id: user.id,
        },
        data: {
          newEmail: user.email,
        },
      })
      await sendEmail(
        user.email,
        "(Orca) Verify your new email address",
        ConfirmNewEmail({
          url,
          name: user.name,
          newEmail: user.email,
        })
      )
    },
    afterEmailVerification: async (user) => {
      await prisma.user.update({
        where: {
          id: user.id,
        },
        data: {
          newEmail: null,
        },
      })
    },
  },

  databaseHooks: {
    user: {
      update: {
        before: async (user, ctx) => {
          if (user.email) {
            const existing = await prisma.user.findFirst({
              where: { newEmail: user.email },
              select: { email: true, name: true },
            })

            if (existing && existing.email !== user.email) {
              const ip =
                ctx?.request?.headers
                  .get("x-forwarded-for")
                  ?.split(",")[0]
                  ?.trim() ||
                ctx?.request?.headers.get("x-real-ip") ||
                "Unknown"
              const device = parseUserAgent(
                ctx?.request?.headers.get("user-agent") ?? null
              )

              try {
                await sendEmail(
                  existing.email,
                  "(Orca) Your account email has been changed",
                  EmailChangedEmail({
                    name: existing.name,
                    newEmail: user.email,
                    device,
                    ip,
                  })
                )
              } catch (err) {
                console.error(
                  "[auth] Failed to send email-changed notification:",
                  err
                )
              }
            }

            return {
              data: {
                ...user,
                newEmail: null,
              },
            }
          }
          return { data: user }
        },
      },
    },
  },

  plugins: [
    admin(),
    twoFactor({
      issuer: "Orca",
    }),
    passkey({
      rpName: "Orca",
      rpID: env.PASSKEY_RP_ID,
      origin: env.PASSKEY_ORIGIN,
      registration: {
        afterVerification: ({ verification }) => ({
          name: getAuthenticatorName(verification.registrationInfo?.aaguid),
        }),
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

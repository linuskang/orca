import { betterAuth } from "better-auth"
import { prismaAdapter } from "better-auth/adapters/prisma"
import { admin, twoFactor } from "better-auth/plugins"
import { getAuthenticatorName, passkey } from "@better-auth/passkey"
import { APIError, createAuthMiddleware } from "better-auth/api"

import { prisma } from "@workspace/db"
import { env } from "@workspace/env"

import { sendEmail } from "./utilities/email"
import { parseUserAgent } from "./utilities/user-agent"

// Email Templates
import { ResetPasswordEmail } from "./emailTemplates/resetPassword"
import { SuccessfulPasswordResetEmail } from "./emailTemplates/successfulPasswordReset"
import { ConfirmNewEmail } from "./emailTemplates/confirmNewEmail"
import { EmailChangedEmail } from "./emailTemplates/emailChanged"
import { SuccessfulAddPasswordEmail } from "./emailTemplates/successfulAddPassword"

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
    deleteUser: {
      enabled: true,
      beforeDelete: async (user) => {
        const ownedTeamCount = await prisma.team.count({
          where: { ownerId: user.id },
        })

        if (ownedTeamCount > 0) {
          throw new APIError("BAD_REQUEST", {
            message:
              "You must assign another owner to your teams or delete them before deleting your account.",
          })
        }

        await prisma.teamInvitation.deleteMany({
          where: { invitedByUserId: user.id },
        })
      },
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

  socialProviders: {
    github: {
      clientId: env.GITHUB_CLIENT_ID,
      clientSecret: env.GITHUB_CLIENT_SECRET,
    },
    google: {
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
    },
    cloudflare: {
      clientId: env.CLOUDFLARE_CLIENT_ID,
      clientSecret: env.CLOUDFLARE_CLIENT_SECRET,
    },
  },

  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["github", "google", "cloudflare"],
      allowDifferentEmails: true,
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
                console.error(err)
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
    account: {
      create: {
        after: async (account, ctx) => {
          if (account.providerId !== "credential" || !account.password) return

          const findOtherAccounts = await prisma.account.findFirst({
            where: {
              userId: account.userId,
              providerId: { not: "credential" },
            },
            select: { id: true },
          })

          if (!findOtherAccounts) return

          const user = await prisma.user.findUnique({
            where: {
              id: account.userId,
            },
            select: {
              email: true,
              name: true,
            },
          })

          if (!user) return

          const reqHeaders = ctx?.request?.headers ?? ctx?.headers
          const ip =
            reqHeaders?.get("x-forwarded-for")?.split(",")[0]?.trim() ||
            reqHeaders?.get("x-real-ip") ||
            "Unknown"

          const device = parseUserAgent(reqHeaders?.get("user-agent") ?? null)

          try {
            await sendEmail(
              user.email,
              "(Orca) A new password has been set for your account",
              SuccessfulAddPasswordEmail({
                name: user.name,
                device,
                ip,
              })
            )
          } catch (err) {
            console.error(err)
          }
        },
      },
    },
  },

  hooks: {
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path == "/change-password") {
        const returned = ctx.context.returned as { user?: unknown } | undefined
        if (!returned || !("user" in returned)) return

        const user = ctx.context.session?.user
        if (!user) return

        const ip =
          ctx.request?.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
          ctx.request?.headers.get("x-real-ip") ||
          "Unknown"

        const device = parseUserAgent(
          ctx.request?.headers.get("user-agent") ?? null
        )

        await sendEmail(
          user.email,
          "(Orca) Your account password has been changed",
          SuccessfulPasswordResetEmail({
            name: user.name,
            device,
            ip,
          })
        )
      }
    }),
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
      authentication: {
        afterVerification: async ({ verification }) => {
          await prisma.passkey.updateMany({
            where: {
              credentialID: verification.authenticationInfo.credentialID,
            },
            data: {
              lastUsed: new Date(),
            },
          })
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

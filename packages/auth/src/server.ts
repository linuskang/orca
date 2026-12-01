import { betterAuth } from "better-auth"
import { prismaAdapter } from "better-auth/adapters/prisma"
import { admin, twoFactor } from "better-auth/plugins"
import { getAuthenticatorName, passkey } from "@better-auth/passkey"
import { prisma } from "@workspace/db"
import { env } from "@workspace/env"

import { sendEmail } from "./utilities/email"
import { parseUserAgent} from "./utilities/user-agent"

// Email Templates
import { ResetPasswordEmail } from "./emailTemplates/resetPassword";
import { SuccessfulPasswordResetEmail } from "./emailTemplates/successfulPasswordReset"

export const auth = betterAuth({
  appName: "Orca",

  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),

  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,

  user: {
    additionalFields: {
      emailNotifications: {
        type: "boolean",
        defaultValue: true,
        required: false,
        input: true,
      },
    },
  },

  emailAndPassword: {
    enabled: true,
    sendResetPassword: async ({ user, url }, request) => {
      const ip =
        request?.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || // cloudflare
        request?.headers.get("x-real-ip") || // nginx
        "Unknown";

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
    onPasswordReset: async ({ user }, request) => {
      const ip =
          request?.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || // cloudflare
          request?.headers.get("x-real-ip") || // nginx
          "Unknown";

      const userAgent = request?.headers.get("user-agent");
      const device = parseUserAgent(userAgent);
      await sendEmail(
          user.email,
          "(Orca) Your account password has been reset",
          SuccessfulPasswordResetEmail({
            name: user.name,
            device,
            ip
          })
      )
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

import { createAuthClient } from "better-auth/react"
import {
  adminClient,
  inferAdditionalFields,
  twoFactorClient,
} from "better-auth/client/plugins"
import {
  PASSKEY_ERROR_CODES,
  passkeyClient,
  type Passkey,
} from "@better-auth/passkey/client"
import type { Auth } from "./server"

export const authClient = createAuthClient({
  plugins: [
    adminClient(),
    twoFactorClient(),
    passkeyClient(),
    inferAdditionalFields<Auth>(),
  ],
})

export { PASSKEY_ERROR_CODES, type Passkey }
export type AuthClient = typeof authClient

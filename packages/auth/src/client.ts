import { createAuthClient } from "better-auth/react"
import { adminClient, twoFactorClient } from "better-auth/client/plugins"
import {
  PASSKEY_ERROR_CODES,
  passkeyClient,
  type Passkey,
} from "@better-auth/passkey/client"

export const authClient = createAuthClient({
  plugins: [adminClient(), twoFactorClient(), passkeyClient()],
})

export { PASSKEY_ERROR_CODES, type Passkey }
export type AuthClient = typeof authClient

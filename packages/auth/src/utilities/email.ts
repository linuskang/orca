import { Resend } from "resend"
import type { ReactElement} from "react"
import { env } from "@workspace/env"

export async function sendEmail(
  to: string,
  subject: string,
  email: ReactElement
) {
  const apiKey = env.RESEND_API_KEY

  if (!apiKey) {
    throw new Error(
      "Resend has not been configured, therefore this email cannot be sent."
    )
  }

  const resend = new Resend(env.RESEND_API_KEY)

  await resend.emails.send({
    from: env.RESEND_FROM_EMAIL,
    to,
    subject,
    react: email,
  })
}

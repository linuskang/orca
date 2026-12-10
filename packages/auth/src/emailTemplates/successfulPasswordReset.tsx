import * as React from "react"
import {
  Body,
  Container,
  Tailwind,
  Head,
  Link,
  Html,
  Preview,
  Section,
  Text,
  Img,
} from "react-email"

interface EmailProps {
  name: string
  device: string
  ip: string
}

export function SuccessfulPasswordResetEmail({ name, device, ip }: EmailProps) {
  return (
    <Html lang="en">
      <Preview>Your account password has successfully been reset.</Preview>
      <Tailwind>
        <Head />

        <Body className="font-sans">
          <Container className="max-w-md">
            <Img
              src="https://c.linuskang.au/orca.svg"
              alt="Orca Logo"
              width={48}
              height={48}
            />
            <Text className="text-sm leading-6 text-zinc-600">Hi {name}.</Text>

            <Text className="text-sm leading-6 text-zinc-600">
              We&apos;re writing to let you know that you're account password
              has successfully been reset from{" "}
              <strong className="font-semibold text-zinc-900">{device}</strong>.
            </Text>

            <Text className="text-sm leading-6 text-zinc-600">
              IP address:{" "}
              <strong className="font-semibold text-zinc-900">{ip}</strong>
            </Text>

            <Text className="text-sm leading-6 text-zinc-600">
              If this is unexpected, please review{" "}
              <Link
                href={`https://google.com`}
                className="font-semibold text-zinc-900 underline"
              >
                your account security settings
              </Link>{" "}
              and contact your organisation administrator.
            </Text>

            <Text className="text-sm leading-6 text-zinc-600">
              Thanks,
              <br />
              The Orca Team
            </Text>
            <Section className="w-full bg-zinc-50 px-6 py-6 text-left">
              <Text className="m-0 text-xs font-medium text-zinc-700">
                <Link
                  href="https://orca.linuskang.au"
                  className="text-zinc-600 underline"
                >
                  Orca
                </Link>
                <span className="mx-2 text-zinc-300">|</span>
                <Link
                  href="https://orca.linuskang.au/docs"
                  className="text-zinc-600 underline hover:text-zinc-900"
                >
                  Documentation
                </Link>
                <span className="mx-2 text-zinc-300">|</span>
                <Link
                  href="https://github.com/linuskang/orca"
                  className="text-zinc-600 underline hover:text-zinc-900"
                >
                  Github
                </Link>
              </Text>

              <Text className="mt-3 text-xs leading-5 text-zinc-500">
                Orca is an{" "}
                <Link
                  className="text-zinc-600 underline"
                  href="https://orca.linuskang.au"
                >
                  open source
                </Link>{" "}
                control plane for managing your homelab containers. Easily
                manage your applications, configure databases, deployments, and
                more.
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  )
}

SuccessfulPasswordResetEmail.PreviewProps = {
  name: "User",
  device: "Chrome 158.0.0",
  ip: "10.0.0.1",
}

export default SuccessfulPasswordResetEmail

import * as React from "react"
import {
  Body,
  Button,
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
  url: string
  name: string
  device: string
  ip: string
}

export function ResetPasswordEmail({ url, name, device, ip }: EmailProps) {
  return (
    <Html lang="en">
      <Preview>
        We&apos;ve received a request to reset your account password.
      </Preview>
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
              We&apos;re writing to let you know that we received a request to
              reset your password for your Orca account from{" "}
              <strong className="font-semibold text-zinc-900">{device}</strong>.
            </Text>
            <Text className="text-sm leading-6 text-zinc-600">
              IP address:{" "}
              <strong className="font-semibold text-zinc-900">{ip}</strong>
            </Text>
            <Text className="text-sm leading-6 text-zinc-600">
              If this was you, please click on the button below to reset your
              password.{" "}
            </Text>

            <Text className="text-sm leading-6 text-zinc-600">
              <strong className="font-semibold text-zinc-900">
                Do not share this link with anyone. Our team will never ask you
                for this link.
              </strong>
            </Text>

            <Button
              href={url}
              style={{
                display: "block",
                backgroundColor: "#0a0a0a",
                color: "#ffffff",
                padding: "14px 20px",
                fontSize: "14px",
                fontWeight: "600",
                textAlign: "center",
                textDecoration: "none",
                borderRadius: "0px",
              }}
            >
              Reset your Password
            </Button>

            <Text className="text-sm leading-6 text-zinc-600">
              If you didn&apos;t request this, you can safely ignore this email.
              Any concerns, please contact your administrator.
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

ResetPasswordEmail.PreviewProps = {
  url: "https://google.com",
  name: "User",
  device: "Chrome 158.0.0",
  ip: "10.0.0.1",
}

export default ResetPasswordEmail

import * as React from "react";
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
} from "react-email";

interface EmailProps {
  url: string
  name: string
  device: string
  ip: string
}

export function ResetPasswordEmail({ url, name, device, ip }: EmailProps) {

  return (
    <Html lang="en">
      <Preview>We&apos;ve received a request to reset your account password. Click here for more information.</Preview>
      <Tailwind>
        <Head />
        <Body className="font-sans">
          <Container className="max-w-md">
            <Text className="text-sm leading-6 text-zinc-600">
              Hi {name}.
            </Text>
            <Text className="text-sm leading-6 text-zinc-600">
              We&apos;re writing to let you know that we received a request to
              reset your password for your Orca account from{" "}
              <strong className="font-semibold text-zinc-900">{device}</strong>.
            </Text>
            <Text className="text-sm leading-6 text-zinc-600">
              IP address: <strong className="font-semibold text-zinc-900">{ip}</strong>
            </Text>
            <Text className="text-sm leading-6 text-zinc-600">
              If this was you, please click on the button below to reset your
              password.
            </Text>

            <Section className="my-7 text-center">
              <Button
                className="inline-block rounded-md bg-zinc-900 px-6 py-3 text-center text-[14px] font-medium text-white no-underline shadow-sm hover:bg-zinc-800"
                style={{
                  backgroundColor: "#18181b",
                  color: "#ffffff",
                  textDecoration: "none",
                  display: "inline-block",
                  padding: "12px 24px",
                  borderRadius: "6px",
                }}
                href={url}
              >
                Reset your password
              </Button>
            </Section>

            <Text className="text-sm leading-6 text-zinc-600">
              If you didn&apos;t request this, you can safely ignore this email.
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
  ip: "10.0.0.1"
}

export default ResetPasswordEmail;
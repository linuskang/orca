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
  teamName: string
  roleName: string
  invitedByEmail: string
  email: string
  invitationLink: string
}

export function TeamInviteEmail({
  teamName,
  roleName,
  invitedByEmail,
  email,
  invitationLink,
}: EmailProps) {
  return (
    <Html lang="en">
      <Preview>You&apos;ve been invited to join {teamName}</Preview>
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
            <Text className="text-sm leading-6 text-zinc-600">
              Hello, {email}.
            </Text>

            <Text className="text-sm leading-6 text-zinc-600">
              You have been invited by{" "}
              <strong className="font-semibold text-zinc-900">
                {invitedByEmail}
              </strong>{" "}
              to join{" "}
              <strong className="font-semibold text-zinc-900">
                {teamName}
              </strong>{" "}
              as a{" "}
              <strong className="font-semibold text-zinc-900">
                {roleName}
              </strong>
              .
            </Text>

            <Text className="text-sm leading-6 text-zinc-600">
              To accept this invitation, please click the button below to join
              the team. This invitation will expire in 14 days.
            </Text>

            <Button
              href={invitationLink}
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
              Accept invitation
            </Button>

            <Text className="text-sm leading-6 text-zinc-600">
              If you weren't expecting this invitation, you can safely ignore
              this email. Any concerns, please contact your administrator.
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

TeamInviteEmail.PreviewProps = {
  email: "me@linuskang.au",
  teamName: "Linus's Team",
  roleName: "Member",
  invitedByEmail: "admin@linuskang.au",
  invitationLink: "https://google.com",
}

export default TeamInviteEmail

import { Inter } from "next/font/google"

import "@workspace/ui/globals.css"
import { cn } from "@workspace/ui/lib/utils"

import { Metadata } from "next"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })

export const metadata: Metadata = {
  title: {
    default: "Orca",
    template: "%s | Orca",
  },
  description:
    "Orca is a homelab management platform that helps you manage your server's containers, deployments, and more.",
  applicationName: "Orca",
  icons: {
    icon: [
      {
        url: "/favicon-light.ico",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/favicon-dark.ico",
        media: "(prefers-color-scheme: light)",
      },
    ],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={cn("font-sans antialiased", inter.variable)}>
      <body>{children}</body>
    </html>
  )
}

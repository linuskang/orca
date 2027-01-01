import * as React from "react"
import { Head, Img } from "react-email"

const LOGO_BASE_URL = "https://orca.linuskang.au"

export function EmailThemeHead() {
  return <Head />
}

export function EmailLogo() {
  return (
    <div
      style={{
        display: "inline-block",
        backgroundColor: "#18181b",
        borderRadius: "11px",
        padding: "9px",
      }}
    >
      <Img
        src={`${LOGO_BASE_URL}/dark-orca-logo.png`}
        alt="Orca Logo"
        width={24}
        height={24}
        style={{ display: "block" }}
      />
    </div>
  )
}

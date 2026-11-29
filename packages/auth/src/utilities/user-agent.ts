
export function parseUserAgent(ua?: string | null): string {
  if (!ua) {
    return "Unknown Device"
  }

  let browser = "Unknown Browser"
  let os = "Unknown OS"

  // Extremely jank way of finding user agent
  if (ua.includes("Firefox/")) browser = "Firefox";
  else if (ua.includes("Edg/")) browser = "Microsoft Edge";
  else if (ua.includes("Chrome/")) browser = "Chrome";
  else if (ua.includes("Safari/")) browser = "Safari";

  if (ua.includes("Mac OS X") || ua.includes("Macintosh")) os = "macOS"
  else if (ua.includes("Windows")) os = "Windows"
  else if (ua.includes("Android")) os = "Android"
  else if (ua.includes("iPhone") || ua.includes("iPad")) os = "iOS"
  else if (ua.includes("Linux")) os = "Linux"

  return `${browser} on ${os}`
}


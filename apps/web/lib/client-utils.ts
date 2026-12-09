export function getInitial(name: string) {
  return name?.trim()?.[0]?.toUpperCase() ?? "?"
}

export const ALLOWED_AVATAR_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
] as const

export type AllowedAvatarType = (typeof ALLOWED_AVATAR_TYPES)[number]

export const MAX_AVATAR_BYTES = 5 * 1024 * 1024

export function isAllowedAvatarType(type: string): type is AllowedAvatarType {
  return (ALLOWED_AVATAR_TYPES as readonly string[]).includes(type)
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result
      if (typeof result !== "string") {
        reject(new Error("Failed to read image file."))
        return
      }
      const commaIndex = result.indexOf(",")
      resolve(commaIndex === -1 ? result : result.slice(commaIndex + 1))
    }
    reader.onerror = () => reject(new Error("Failed to read image file."))
    reader.readAsDataURL(file)
  })
}

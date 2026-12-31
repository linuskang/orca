export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const

export const MAX_AVATAR_BYTES = 5 * 1024 * 1024 // 5 MB

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => {
      const res = reader.result as string

      resolve(res.split(",")[1] ?? "")
    }

    reader.onerror = () => reject(new Error("something went wrong"))
    reader.readAsDataURL(file)
  })
}

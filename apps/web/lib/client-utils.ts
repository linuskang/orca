export function initial(name: string, email: string) {
  (name.trim() || email.trim())[0]?.toUpperCase()
}

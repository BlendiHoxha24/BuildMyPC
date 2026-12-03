/** Where to go after signing in. Only pages of this site: "//host" leads away. */
export const safeNext = (next: string | null) =>
  next && /^[/](?![/\x5c])/.test(next) ? next : '/builds'

/** Session address from a ?session= value, or undefined when it is missing or not a valid one. */
export function sessionParam(value: string | string[] | undefined): string | undefined {
  return typeof value === "string" && /^[a-z0-9-]{1,60}$/.test(value) ? value : undefined;
}

/** Adds the chosen session to a booking page link, so it survives the intake form. */
export function withSession(path: "/book" | "/book/intake", slug: string | undefined): string {
  return slug ? `${path}?session=${slug}` : path;
}

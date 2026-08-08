/**
 * Turns provider auth errors into product-level copy. Nothing internal —
 * no status codes, provider names or raw messages — reaches the screen.
 */
export function authErrorMessage(error: { message?: string; status?: number } | null): string {
  const raw = (error?.message ?? "").toLowerCase();

  if (raw.includes("invalid login credentials"))
    return "That email and password don't match an account.";
  if (raw.includes("email not confirmed"))
    return "Confirm your email address first — check your inbox for the link.";
  if (raw.includes("already registered") || raw.includes("already been registered"))
    return "An account already exists for this email. Try signing in instead.";
  if (raw.includes("pwned") || raw.includes("weak") || raw.includes("compromised"))
    return "This password has appeared in a known data breach. Please choose a different one.";
  if (raw.includes("password should be") || raw.includes("at least 6"))
    return "Use a longer password — at least 8 characters.";
  if (raw.includes("invalid email") || raw.includes("email address"))
    return "Enter a valid email address.";
  if (raw.includes("rate limit") || raw.includes("too many"))
    return "Too many attempts. Please wait a minute and try again.";
  if (raw.includes("expired") || raw.includes("token"))
    return "This link has expired. Request a new one and try again.";
  if (raw.includes("network") || raw.includes("fetch"))
    return "We couldn't reach the server. Check your connection and try again.";

  return "Something went wrong. Please try again.";
}

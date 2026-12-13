import { NextResponse, type NextRequest } from "next/server"
import type { EmailOtpType, User } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase/server"

// Only allow redirects inside ODINI, never to another website
function safeNext(next: string | null): string {
  if (next && next.startsWith("/") && !next.startsWith("//")) return next
  return "/user"
}

// First Google/Facebook sign-in: create the ODINI profile from the name the
// provider gives us. People who already had an ODINI account with the same
// email are linked to it by Supabase, so they already have a profile and this
// does nothing for them.
async function ensureProfile(
  supabase: Awaited<ReturnType<typeof createClient>>,
  user: User
) {
  const { data: existing, error: readError } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle()

  if (readError) {
    console.error("auth callback: profile check failed:", readError.message)
    return
  }
  if (existing) return

  const meta = user.user_metadata ?? {}
  const name = String(meta.full_name ?? meta.name ?? "").trim()

  // Same as email sign-up: the full name goes in `firstname`.
  // No phone yet: they're asked for it when they book or become a host.
  const { error } = await supabase
    .from("profiles")
    .insert({ id: user.id, firstname: name || null })

  // 23505 = someone else created it a moment ago; that's fine
  if (error && error.code !== "23505") {
    console.error("auth callback: profile create failed:", error.message)
  }
}

// Where people land after:
//   - Google / Facebook sign-in (arrives with ?code=..., or ?error=... if cancelled)
//   - links in Supabase emails (password reset, sign-up confirmation)
// It signs the user in, then sends them on to `next`.
export async function GET(request: NextRequest) {
  const url = new URL(request.url)
  const next = safeNext(url.searchParams.get("next"))

  // On Vercel, use the real public address rather than the internal one
  const forwardedHost = request.headers.get("x-forwarded-host")
  const base =
    process.env.NODE_ENV !== "development" && forwardedHost
      ? `https://${forwardedHost}`
      : url.origin

  // Google/Facebook sent the user back without signing in (cancelled, or refused)
  const providerError = url.searchParams.get("error")
  if (providerError) {
    console.error(
      "auth callback: provider error:",
      providerError,
      url.searchParams.get("error_description")
    )
    return NextResponse.redirect(
      `${base}/auth/login?error=oauth&next=${encodeURIComponent(next)}`
    )
  }

  const supabase = await createClient()

  // Type 1: Google/Facebook sign-in, and the default Supabase email link (?code=...)
  const code = url.searchParams.get("code")
  if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      if (data.user) await ensureProfile(supabase, data.user)
      return NextResponse.redirect(`${base}${next}`)
    }
    console.error("auth callback (code) failed:", error.message)
  }

  // Type 2: links that arrive with ?token_hash=...&type=... (if you customise the email templates)
  const tokenHash = url.searchParams.get("token_hash")
  const type = url.searchParams.get("type") as EmailOtpType | null
  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type })
    if (!error) return NextResponse.redirect(`${base}${next}`)
    console.error("auth callback (token_hash) failed:", error.message)
  }

  // Link missing, expired or already used
  return NextResponse.redirect(`${base}/auth/login?error=link`)
}

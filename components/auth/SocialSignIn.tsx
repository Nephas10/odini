"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/supabase"
import {
  ENABLED_SOCIAL_PROVIDERS,
  type SocialProvider,
} from "@/lib/auth/providers"

const LABELS: Record<SocialProvider, string> = {
  google: "Google",
  facebook: "Facebook",
}

type Props = {
  // Where to go after signing in (already checked to be an ODINI page)
  next: string
  // Shown under the buttons
  mode: "login" | "signup"
}

// "Continue with Google / Facebook" buttons.
// The provider sends the user back to /auth/callback, which signs them in and
// creates their profile if it's their first time. If they already have an
// ODINI account with the same email, Supabase links it to that account, so
// they get their existing profile and bookings.
export default function SocialSignIn({ next, mode }: Props) {
  const [loading, setLoading] = useState<SocialProvider | null>(null)
  const [error, setError] = useState("")

  if (ENABLED_SOCIAL_PROVIDERS.length === 0) return null

  async function continueWith(provider: SocialProvider) {
    setError("")
    setLoading(provider)

    const supabase = createClient()
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`

    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo,
        // Google: always let people choose which account (shared phones)
        ...(provider === "google"
          ? { queryParams: { prompt: "select_account" } }
          : {}),
      },
    })

    // On success the browser leaves for Google/Facebook, so we only get
    // here if something went wrong before that.
    if (error) {
      console.error(`${provider} sign-in failed:`, error.message)
      setError(`We couldn't open ${LABELS[provider]} sign-in. Please try again, or use your email below.`)
      setLoading(null)
    }
  }

  return (
    <div>
      <div className="space-y-3">
        {ENABLED_SOCIAL_PROVIDERS.map((provider) => (
          <button
            key={provider}
            type="button"
            onClick={() => continueWith(provider)}
            disabled={loading !== null}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white px-5 py-3.5 text-sm font-bold text-black transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading === provider
              ? `Opening ${LABELS[provider]}...`
              : `Continue with ${LABELS[provider]}`}
          </button>
        ))}
      </div>

      {error && (
        <p
          role="alert"
          className="mt-3 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm leading-6 text-red-300"
        >
          {error}
        </p>
      )}

      {mode === "signup" && (
        <p className="mt-3 text-center text-xs leading-5 text-white/40">
          By continuing, you agree to our{" "}
          <a
            href="/terms"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#FF8CA5] hover:underline"
          >
            Terms and Conditions
          </a>{" "}
          and{" "}
          <a
            href="/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#FF8CA5] hover:underline"
          >
            Privacy Policy
          </a>
          .
        </p>
      )}

      {/* Divider */}
      <div className="my-6 flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-white/10" />
        <span className="text-xs font-medium uppercase tracking-wider text-white/40">
          or use your email
        </span>
        <span className="h-px flex-1 bg-white/10" />
      </div>
    </div>
  )
}

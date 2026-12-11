// Which "Continue with ..." buttons show on the login and sign-up pages.
//
// Switch a provider on here ONLY after it's set up in Supabase
// (Authentication -> Sign In / Providers). If a button is shown before that,
// tapping it gives the user an error.
export const SOCIAL_PROVIDERS = {
  google: true,
  facebook: false,
} as const

export type SocialProvider = keyof typeof SOCIAL_PROVIDERS

export const ENABLED_SOCIAL_PROVIDERS = (
  Object.keys(SOCIAL_PROVIDERS) as SocialProvider[]
).filter((provider) => SOCIAL_PROVIDERS[provider])

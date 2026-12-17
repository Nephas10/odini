import Link from "next/link"
import LiquidHeroPhotos from "./LiquidHeroPhotos"

type Props = {
  isLoggedIn: boolean
}

const HEADLINE = ["zambia is", "outside."]

export default function LandingHero({ isLoggedIn }: Props) {
  return (
    <section className="relative isolate flex min-h-svh flex-col justify-end overflow-hidden bg-black text-white">
      <LiquidHeroPhotos />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-t from-black via-black/50 via-50% to-black/10" />

      {/* Clicks pass through to the photos, except on the buttons */}
      <div className="pointer-events-none px-4 pb-8 pt-28 sm:px-8 sm:pb-10">
        <h1
          aria-label={HEADLINE.join(" ")}
          className="text-[min(23vw,30svh)] font-black leading-[0.8] tracking-[-0.06em] sm:text-[min(23vw,36svh)]"
        >
          {HEADLINE.map((line, index) => (
            // The padding stops the mask from cutting off the letters
            <span
              key={line}
              aria-hidden="true"
              className="-mx-[0.06em] -mb-[0.12em] block overflow-hidden px-[0.06em] pb-[0.12em]"
            >
              <span
                className="landing-hero-line block"
                style={{ animationDelay: `${index * 110}ms` }}
              >
                {line}
              </span>
            </span>
          ))}
        </h1>

        <div className="mt-10 flex flex-col gap-6 sm:mt-12 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-md text-lg font-medium leading-snug sm:text-xl">
            Parties, places to stay and things to do. Find it, book it, be there.
          </p>

          <div className="pointer-events-auto flex flex-wrap gap-3 text-base font-bold">
            <Link
              href="/explore"
              className="inline-flex min-h-14 items-center rounded-full bg-[#e8365d] px-8 text-black transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              See what&apos;s on
            </Link>
            <Link
              href={isLoggedIn ? "/user" : "/auth/signup"}
              className="inline-flex min-h-14 items-center rounded-full border-2 border-white px-8 transition-colors hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              {isLoggedIn ? "My account" : "Join Odini"}
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

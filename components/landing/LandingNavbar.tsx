import Link from "next/link"
import Image from "next/image"

type Props = {
  isLoggedIn: boolean
}

// Sits on top of the hero photo
export default function LandingNavbar({ isLoggedIn }: Props) {
  return (
    <header className="absolute inset-x-0 top-0 z-50 text-white">
      <nav
        aria-label="Main navigation"
        className="flex items-center justify-between gap-4 px-4 py-4 sm:px-8 sm:py-6"
      >
        <Link
          href="/"
          aria-label="Odini homepage"
          className="relative h-12 w-12 overflow-hidden rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <Image
            src="/odini.jpeg"
            alt=""
            fill
            sizes="48px"
            className="object-cover"
          />
        </Link>

        <div className="flex items-center gap-1 text-sm font-semibold sm:gap-2 sm:text-base">
          <Link
            href="/explore"
            className="hidden min-h-11 items-center rounded-full px-4 transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white sm:inline-flex"
          >
            Explore
          </Link>

          {!isLoggedIn && (
            <Link
              href="/auth/login"
              className="inline-flex min-h-11 items-center rounded-full px-4 transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white"
            >
              Log in
            </Link>
          )}

          <Link
            href={isLoggedIn ? "/user" : "/auth/signup"}
            className="inline-flex min-h-11 items-center rounded-full bg-white px-5 text-black transition-colors hover:bg-[#e8365d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {isLoggedIn ? "My account" : "Sign up"}
          </Link>
        </div>
      </nav>
    </header>
  )
}

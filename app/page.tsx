import { Outfit } from "next/font/google"

import { getCurrentUser } from "@/lib/supabase/auth"
import FeaturedHosts from "@/components/landing/FeaturedHosts"
import FeaturedListings from "@/components/landing/FeaturedListings"
import LandingFooter from "@/components/landing/LandingFooter"
import LandingHero from "@/components/landing/LandingHero"
import LandingNavbar from "@/components/landing/LandingNavbar"
import PhoneStory from "@/components/landing/PhoneStory"
import SeasonAccordion from "@/components/landing/SeasonAccordion"

const outfit = Outfit({
  subsets: ["latin"],
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
})

// The first page visitors see, and where logging out returns to
export default async function Home() {
  const isLoggedIn = Boolean(await getCurrentUser())

  return (
    <main className={`${outfit.className} relative bg-black`}>
      <LandingNavbar isLoggedIn={isLoggedIn} />
      <LandingHero isLoggedIn={isLoggedIn} />
      <SeasonAccordion />
      <PhoneStory isLoggedIn={isLoggedIn} />
      <FeaturedListings isLoggedIn={isLoggedIn} />
      <FeaturedHosts />
      <LandingFooter />
    </main>
  )
}

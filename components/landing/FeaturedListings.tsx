import Link from "next/link"
import { ArrowUpRight, CalendarDays, MapPin } from "lucide-react"

import { createClient } from "@/lib/supabase/server"
import ScrollStack from "./ScrollStack"

type Props = {
  isLoggedIn: boolean
}

type EventTimes = { event_time: string | null; end_time: string | null }

const MAX_CARDS = 6

// Logged-out visitors can only open the newest seven listings
// (see app/listing/[id]/page.tsx)
const GUEST_LISTING_LIMIT = 7

const CARD_COLOURS = [
  "bg-black text-white",
  "bg-[#e8365d] text-black",
  "bg-[#7A1F2B] text-white",
  "bg-[#FF8CA5] text-black",
]

const PRICE_UNIT: Record<string, string> = {
  stay: "/ night",
  event: "/ ticket",
  activity: "/ person",
}

// Supabase types the joined row as a list, but it returns one object
function one<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null
  return value ?? null
}

function formatEventDate(iso: string) {
  return new Date(iso).toLocaleString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Lusaka",
  })
}

// Listings without a date sort last
function startTime(iso: string | null) {
  return iso ? Date.parse(iso) : Number.MAX_SAFE_INTEGER
}

// Upcoming events (soonest first), then stays and activities.
// Events that are over are left out.
async function getCurrentListings() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("listings")
    .select(
      "id, title, listing_type, price, location, image_url, events ( event_time, end_time )"
    )
    .eq("is_active", true)
    .in("listing_type", ["stay", "event", "activity"])
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })

  if (error) {
    console.error("Landing listings error:", error.message)
    return []
  }

  const now = Date.now()

  return data
    .map(({ events, ...listing }, index) => {
      const times = one(events as EventTimes | EventTimes[] | null)
      return {
        ...listing,
        startsAt: times?.event_time ?? null,
        endsAt: times?.end_time ?? times?.event_time ?? null,
        guestsCanOpen: index < GUEST_LISTING_LIMIT,
      }
    })
    .filter(
      (listing) =>
        listing.listing_type !== "event" ||
        (listing.endsAt !== null && Date.parse(listing.endsAt) >= now)
    )
    .sort((a, b) => startTime(a.startsAt) - startTime(b.startsAt))
    .slice(0, MAX_CARDS)
}

export default async function FeaturedListings({ isLoggedIn }: Props) {
  const listings = await getCurrentListings()
  if (listings.length === 0) return null

  return (
    <section
      aria-labelledby="featured-title"
      className="bg-white px-2 pb-20 pt-20 text-black sm:px-3 sm:pb-28 sm:pt-28"
    >
      <h2
        id="featured-title"
        className="mb-10 text-balance px-2 text-5xl font-black leading-[0.9] tracking-[-0.05em] sm:mb-14 sm:px-5 sm:text-7xl lg:text-8xl"
      >
        here&apos;s what&apos;s on.
      </h2>

      <ScrollStack>
        {listings.map((listing, index) => (
          <article
            key={listing.id}
            className={`relative flex h-full flex-col overflow-hidden rounded-3xl md:grid md:grid-cols-2 ${
              CARD_COLOURS[index % CARD_COLOURS.length]
            }`}
          >
            {/* Many photos are flyers, so they're shown whole, never cropped */}
            <div className="flex min-h-0 flex-1 items-center justify-center p-4 md:order-last md:h-full md:p-8">
              {listing.image_url ? (
                <img
                  src={listing.image_url}
                  alt=""
                  loading="lazy"
                  className="max-h-full max-w-full rounded-2xl object-contain"
                />
              ) : (
                <p className="text-lg font-semibold">Photo coming soon</p>
              )}
            </div>

            <div className="flex min-w-0 flex-col p-5 pt-1 md:justify-between md:p-10">
              <p className="hidden text-xl font-bold capitalize md:block">
                {listing.listing_type}
              </p>

              <div>
                <h3 className="line-clamp-3 text-balance break-words text-3xl font-black leading-[0.95] tracking-[-0.04em] md:text-[clamp(2.5rem,5vw,5.5rem)] md:leading-[0.9]">
                  <Link
                    href={
                      isLoggedIn || !listing.guestsCanOpen
                        ? `/user/listings/${listing.id}`
                        : `/listing/${listing.id}`
                    }
                    className="outline-none after:absolute after:inset-0 after:rounded-3xl focus-visible:after:ring-4 focus-visible:after:ring-inset focus-visible:after:ring-current"
                  >
                    {listing.title}
                  </Link>
                </h3>

                <div className="mt-3 space-y-1 text-base font-medium md:mt-6 md:space-y-2 md:text-xl">
                  {listing.startsAt && (
                    <p className="flex items-start gap-2">
                      <CalendarDays className="mt-[0.2em] size-[1.1em] shrink-0" />
                      {formatEventDate(listing.startsAt)}
                    </p>
                  )}
                  {listing.location && (
                    <p className="flex items-start gap-2">
                      <MapPin className="mt-[0.2em] size-[1.1em] shrink-0" />
                      <span className="line-clamp-1">{listing.location}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-4">
                <p className="text-2xl font-black md:text-4xl">
                  {listing.price === null
                    ? "Price on request"
                    : listing.price === 0
                      ? "Free"
                      : `K${listing.price.toLocaleString("en-ZM")}`}
                  {Boolean(listing.price) && (
                    <span className="ml-1.5 text-base font-semibold md:text-xl">
                      {PRICE_UNIT[listing.listing_type]}
                    </span>
                  )}
                </p>
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white text-black md:size-16">
                  <ArrowUpRight className="size-6 md:size-8" />
                </span>
              </div>
            </div>
          </article>
        ))}
      </ScrollStack>

      <div className="relative mt-14 flex justify-center">
        <Link
          href="/explore"
          className="inline-flex min-h-14 items-center rounded-full bg-black px-8 font-bold text-white transition-colors hover:bg-[#e8365d] hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
        >
          See everything
        </Link>
      </div>
    </section>
  )
}

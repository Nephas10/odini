
import { getListings } from "./action"
import ListingsClient from "./ListingsClient"
import { normalizeEventSchedule } from "@/lib/explore/eventDates"
import { unstable_rethrow } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/supabase/auth"
import { getHostNames } from "@/lib/hosts"


export default async function UserPage() {
  const supabase = await createClient()

  // Retrieve the authenticated user
  const user = await getCurrentUser()

  // Listings and this user's saved ids load at the same time (one wait, not two)
  const [result, saved] = await Promise.all([
    // Retrieve listings
    getListings().catch((error: unknown) => {
      unstable_rethrow(error)

      console.error("Explore discovery retrieval failed")

      return {
        success: false,
        listings: [],
        error: null,
      }
    }),

    // Retrieve saved listing IDs for the current user
    user
      ? supabase.from("saved_listings").select("listing_id").eq("user_id", user.id)
      : Promise.resolve(null),
  ])

  const hostNames = await getHostNames(
    (result.listings ?? []).map((listing) => listing.host_id)
  )

  let savedIds: string[] = []

  if (saved) {
    const { data: savedListings, error: savedError } = saved

    if (savedError) {
      console.error(
        "Unable to load saved listings:",
        savedError.message
      )
    } else {
      savedIds = savedListings?.map(
        (item) => item.listing_id
      ) ?? []
    }
  }

  return (
    <main className="min-h-screen bg-black text-white">

      {/* Intro */}
      <section className="bg-black">
        <div className="mx-auto max-w-7xl px-4 pb-4 pt-6 sm:px-6 sm:pt-8">

          <h1 className="text-sm font-semibold uppercase tracking-wider text-[#e8365d]">
            Explore Zambia
          </h1>

        </div>
      </section>

      {/* Search, categories and listings */}
      <div className="mx-auto max-w-7xl px-4 pb-12 sm:px-6">

        {result.success ? (
          <ListingsClient
            listings={(result.listings ?? []).map((listing) => ({
              ...listing,
              hostName: hostNames.get(listing.host_id) ?? null,
              eventSchedule: normalizeEventSchedule(
                listing.events
              ),
            }))}
            savedIds={savedIds}
          />
        ) : (
          <section
            role="alert"
            className="rounded-2xl border border-white/20 bg-black p-8"
          >
            <h2 className="text-lg font-semibold text-white">
              Unable to load listings
            </h2>

            <p className="mt-2 text-sm text-white/70">
              Please try refreshing this page.
              Your listings could not be retrieved.
            </p>
          </section>
        )}

      </div>
    </main>
  )
}

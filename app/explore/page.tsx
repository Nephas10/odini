
import { createClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/supabase/auth"
import { getHostNames } from "@/lib/hosts"
import PublicExploreClient from "./PublicExploreClient"

const GUEST_LISTING_LIMIT = 7

type Props = {
  searchParams: Promise<{
    category?: string
  }>
}

const VALID_CATEGORIES = [
  "all",
  "stay",
  "event",
  "activity",
  "service",
]

export default async function PublicExplorePage({
  searchParams,
}: Props) {
  const supabase = await createClient()

  // Read the category supplied by the landing page
  const { category } = await searchParams

  const initialCategory =
    category && VALID_CATEGORIES.includes(category)
      ? category
      : "all"

  // Authentication determines how many listings
  // the visitor can browse.
  const user = await getCurrentUser()

  const isLoggedIn = !!user

  // Only published listings are discoverable.
  // Match the ordering used by the homepage and
  // public listing details page.
  let query = supabase
    .from("listings")
    .select(`
      id,
      host_id,
      title,
      description,
      listing_type,
      location,
      price,
      image_url
    `)
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })

  // Guests can see only seven listings.
  // Fetch one extra to know whether to show
  // the invitation to explore more.
  if (!isLoggedIn) {
    query = query.limit(GUEST_LISTING_LIMIT + 1)
  }

  const { data, error } = await query

  if (error) {
    console.error(
      "Public Explore error:",
      error.message
    )
  }

  const listings = data ?? []

  const hasMoreListings =
    !isLoggedIn &&
    listings.length > GUEST_LISTING_LIMIT

  const visibleListings = isLoggedIn
    ? listings
    : listings.slice(0, GUEST_LISTING_LIMIT)

  // Host names and host pages are for signed-in users only
  const hostNames = isLoggedIn
    ? await getHostNames(visibleListings.map((listing) => listing.host_id))
    : new Map<string, string>()

  return (
    <PublicExploreClient
      key={initialCategory}
      listings={visibleListings.map((listing) => ({
        ...listing,
        hostName: hostNames.get(listing.host_id) ?? null,
      }))}
      hasError={Boolean(error)}
      isLoggedIn={isLoggedIn}
      hasMoreListings={hasMoreListings}
      initialCategory={initialCategory}
    />
  )
}

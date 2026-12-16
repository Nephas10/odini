import { getHostDisplayName, type PublicHost } from "@/lib/hosts"
import { getCurrentUser } from "@/lib/supabase/auth"
import { createClient } from "@/lib/supabase/server"

// Reads for saved hosts and venues, for server components.
// Saving and removing are server actions in app/user/saved/action.ts.

export type SavedHost = {
  id: string
  name: string
  hostSince: string | null
  savedAt: string
}

export type SavedVenue = {
  id: string
  name: string
  description: string | null
  location: string | null
  savedAt: string
}

type Venue = {
  id: string
  name: string
  description: string | null
  location: string | null
}

// Supabase types the joined row as a list, but it returns one object
function one<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null
  return value ?? null
}

export async function getSavedHosts(): Promise<{
  success: boolean
  hosts: SavedHost[]
  error: string | null
}> {
  const user = await getCurrentUser()
  if (!user) {
    return { success: false, hosts: [], error: "Please log in to see saved hosts." }
  }

  const supabase = await createClient()

  const { data: follows, error } = await supabase
    .from("host_follows")
    .select("host_id, created_at")
    .eq("follower_id", user.id)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching saved hosts:", error.message)
    return { success: false, hosts: [], error: "Unable to load saved hosts." }
  }

  if (follows.length === 0) return { success: true, hosts: [], error: null }

  // Profiles are private, so host names come from a database function
  const { data: profiles, error: profilesError } = await supabase.rpc(
    "public_hosts",
    { p_host_ids: follows.map((follow) => follow.host_id) }
  )

  if (profilesError) {
    console.error("Error fetching saved host names:", profilesError.message)
    return { success: false, hosts: [], error: "Unable to load saved hosts." }
  }

  const byId = new Map(
    ((profiles ?? []) as PublicHost[]).map((profile) => [profile.id, profile])
  )

  // Anyone who has stopped being a host isn't returned, so they drop out here
  const hosts = follows.flatMap((follow) => {
    const profile = byId.get(follow.host_id)
    if (!profile) return []

    return [{
      id: profile.id,
      name: getHostDisplayName(profile),
      hostSince: profile.host_since,
      savedAt: follow.created_at,
    }]
  })

  return { success: true, hosts, error: null }
}

export async function getSavedVenues(): Promise<{
  success: boolean
  venues: SavedVenue[]
  error: string | null
}> {
  const user = await getCurrentUser()
  if (!user) {
    return { success: false, venues: [], error: "Please log in to see saved venues." }
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from("saved_venues")
    .select(`
      venue_id,
      created_at,
      venue:venues (
        id,
        name,
        description,
        location
      )
    `)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching saved venues:", error.message)
    return { success: false, venues: [], error: "Unable to load saved venues." }
  }

  const rows = (data ?? []) as {
    venue_id: string
    created_at: string
    venue: Venue | Venue[] | null
  }[]

  // The foreign key guarantees the venue exists, so a missing one means the
  // database rules (RLS) hide it. Report that rather than an empty list.
  if (rows.some((row) => !one(row.venue))) {
    console.error("Saved venue not readable, check RLS on venues")
    return { success: false, venues: [], error: "Unable to load saved venues." }
  }

  const venues = rows.flatMap((row) => {
    const venue = one(row.venue)
    return venue ? [{ ...venue, savedAt: row.created_at }] : []
  })

  return { success: true, venues, error: null }
}

// For a save button's starting state. Logged-out visitors get false.
export async function isHostSaved(hostId: string): Promise<boolean> {
  const user = await getCurrentUser()
  if (!user) return false

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("host_follows")
    .select("host_id")
    .eq("follower_id", user.id)
    .eq("host_id", hostId)
    .maybeSingle()

  if (error) console.error("Saved host check failed:", error.message)

  return Boolean(data)
}

export async function isVenueSaved(venueId: string): Promise<boolean> {
  const user = await getCurrentUser()
  if (!user) return false

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("saved_venues")
    .select("venue_id")
    .eq("user_id", user.id)
    .eq("venue_id", venueId)
    .maybeSingle()

  if (error) console.error("Saved venue check failed:", error.message)

  return Boolean(data)
}

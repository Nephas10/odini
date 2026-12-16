
"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

type SavedResult = {
  success: boolean
  error?: string
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export async function setListingSaved(
  listingId: string,
  shouldSave: boolean
): Promise<SavedResult> {

  const supabase = await createClient()

  // 1. Verify authentication
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return {
      success: false,
      error: "Please log in to save listings.",
    }
  }

  // 2. Validate listing ID
  if (!UUID_PATTERN.test(listingId)) {
    return {
      success: false,
      error: "Invalid listing ID.",
    }
  }

  if (shouldSave) {

    // 3. Verify the listing exists and is published
    const { data: listing, error: listingError } = await supabase
      .from("listings")
      .select("id")
      .eq("id", listingId)
      .eq("is_active", true)
      .maybeSingle()

    if (listingError || !listing) {
      return {
        success: false,
        error: "This listing is no longer available.",
      }
    }

    // 4. Save the listing
    const { error } = await supabase
      .from("saved_listings")
      .insert({
        user_id: user.id,
        listing_id: listingId,
      })

    // 23505 means the listing was already saved
    if (error && error.code !== "23505") {
      console.error("Save listing failed:", error.message)

      return {
        success: false,
        error: "Unable to save listing. Please try again.",
      }
    }

  } else {

    // 5. Remove the listing from saved items
    const { error } = await supabase
      .from("saved_listings")
      .delete()
      .eq("user_id", user.id)
      .eq("listing_id", listingId)

    if (error) {
      console.error("Remove saved listing failed:", error.message)

      return {
        success: false,
        error: "Unable to remove saved listing.",
      }
    }
  }

  // 6. Refresh affected pages
  revalidatePath("/user/saved")
  revalidatePath("/user")

  return {
    success: true,
  }
}

// Saved hosts live in the host_follows table
export async function setHostSaved(
  hostId: string,
  shouldSave: boolean
): Promise<SavedResult> {
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return { success: false, error: "Please log in to save hosts." }
  }

  if (!UUID_PATTERN.test(hostId)) {
    return { success: false, error: "Invalid host ID." }
  }

  if (shouldSave) {
    if (hostId === user.id) {
      return { success: false, error: "You can't save your own host page." }
    }

    // The foreign key accepts any profile, so check this one is a host
    const { data: host, error: hostError } = await supabase
      .rpc("public_hosts", { p_host_ids: [hostId] })
      .maybeSingle()

    if (hostError) {
      console.error("Save host lookup failed:", hostError.message)
      return { success: false, error: "Unable to save host. Please try again." }
    }

    if (!host) {
      return { success: false, error: "This host is no longer available." }
    }

    const { error } = await supabase
      .from("host_follows")
      .insert({ follower_id: user.id, host_id: hostId })

    // 23505 means the host was already saved
    if (error && error.code !== "23505") {
      console.error("Save host failed:", error.message)
      return { success: false, error: "Unable to save host. Please try again." }
    }
  } else {
    const { error } = await supabase
      .from("host_follows")
      .delete()
      .eq("follower_id", user.id)
      .eq("host_id", hostId)

    if (error) {
      console.error("Remove saved host failed:", error.message)
      return { success: false, error: "Unable to remove saved host." }
    }
  }

  revalidatePath("/user/saved")
  revalidatePath(`/host/${hostId}`)

  return { success: true }
}

export async function setVenueSaved(
  venueId: string,
  shouldSave: boolean
): Promise<SavedResult> {
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return { success: false, error: "Please log in to save venues." }
  }

  if (!UUID_PATTERN.test(venueId)) {
    return { success: false, error: "Invalid venue ID." }
  }

  if (shouldSave) {
    const { error } = await supabase
      .from("saved_venues")
      .insert({ user_id: user.id, venue_id: venueId })

    // 23503 means the venue doesn't exist (foreign key)
    if (error?.code === "23503") {
      return { success: false, error: "This venue is no longer available." }
    }

    // 23505 means the venue was already saved
    if (error && error.code !== "23505") {
      console.error("Save venue failed:", error.message)
      return { success: false, error: "Unable to save venue. Please try again." }
    }
  } else {
    const { error } = await supabase
      .from("saved_venues")
      .delete()
      .eq("user_id", user.id)
      .eq("venue_id", venueId)

    if (error) {
      console.error("Remove saved venue failed:", error.message)
      return { success: false, error: "Unable to remove saved venue." }
    }
  }

  revalidatePath("/user/saved")

  return { success: true }
}

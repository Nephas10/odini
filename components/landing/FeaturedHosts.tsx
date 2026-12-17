import { getImageProps } from "next/image"

import { createClient } from "@/lib/supabase/server"
import HostMarquee, { type HostCard } from "./HostMarquee"

function toBlurredPhoto(src: string) {
  return getImageProps({ src, alt: "", width: 32, height: 32 }).props.src
}

// Businesses with published listings. Names come from the landing_hosts()
// database function; each card's photo and location from their newest listing.
async function getHostCards(): Promise<HostCard[]> {
  const supabase = await createClient()
  const [{ data: hosts, error: hostsError }, { data: listings, error: listingsError }] =
    await Promise.all([
      supabase.rpc("landing_hosts"),
      supabase
        .from("listings")
        .select("host_id, location, image_url")
        .eq("is_active", true)
        .order("created_at", { ascending: false }),
    ])

  if (hostsError || listingsError) {
    console.error("Landing hosts error:", (hostsError ?? listingsError)?.message)
    return []
  }

  return ((hosts ?? []) as { id: string; business_name: string }[]).map((host) => {
    const own = listings.filter((listing) => listing.host_id === host.id)
    const photo = own.find((listing) => listing.image_url)?.image_url

    return {
      id: host.id,
      name: host.business_name,
      location: own.find((listing) => listing.location)?.location ?? null,
      blurredPhoto: photo ? toBlurredPhoto(photo) : null,
    }
  })
}

export default async function FeaturedHosts() {
  const hosts = await getHostCards()
  if (hosts.length === 0) return null

  return <HostMarquee title="meet your hosts." hosts={hosts} />
}

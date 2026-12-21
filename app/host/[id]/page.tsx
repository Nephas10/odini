import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import ListingPreviewCard from "@/components/landing/ListingPreviewCard"
import { createClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/supabase/auth"
import { getHostDisplayName, type PublicHost } from "@/lib/hosts"
import { isHostSaved } from "@/lib/saved"
import SaveHostButton from "@/components/saved/SaveHostButton"

type Props = {
  params: Promise<{ id: string }>
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export default async function PublicHostPage({ params }: Props) {
  const { id: hostId } = await params
  if (!UUID_PATTERN.test(hostId)) notFound()

  const supabase = await createClient()
  const [
    { data: host, error: hostError },
    { data: listings, error: listingsError },
    user,
    saved,
  ] = await Promise.all([
    // Profiles are private, so host names come from a database function
    supabase
      .rpc("public_hosts", { p_host_ids: [hostId] })
      .maybeSingle<PublicHost>(),
    supabase
      .from("listings")
      .select("id, title, description, listing_type, price, location, image_url")
      .eq("host_id", hostId)
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false }),
    getCurrentUser(),
    isHostSaved(hostId),
  ])

  if (hostError) {
    console.error("Public host profile error:", hostError.message)
    notFound()
  }
  if (!host) notFound()

  if (listingsError) {
    console.error("Public host listings error:", listingsError.message)
  }

  const displayName = getHostDisplayName(host, hostId)

  return (
    <main className="min-h-screen bg-black px-4 py-10 text-white sm:px-6 sm:py-14">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/explore"
          className="inline-flex items-center gap-2 text-sm text-white/60 transition hover:text-[#FF8CA5]"
        >
          <ArrowLeft size={16} />
          Back to Explore
        </Link>

        <header className="mt-8 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#FF8CA5]">
              ODINI host
            </p>
            <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
              {displayName}
            </h1>
            <p className="mt-2 text-sm text-white/55">
              Listings by {displayName}
            </p>
          </div>

          {user && user.id !== hostId && (
            <SaveHostButton hostId={hostId} initialSaved={saved} />
          )}
        </header>

        {listingsError ? (
          <div
            role="alert"
            className="mt-8 rounded-2xl border border-red-500/20 p-8 text-center"
          >
            <h2 className="font-semibold">Unable to load listings</h2>
            <p className="mt-2 text-sm text-white/55">
              Please refresh the page and try again.
            </p>
          </div>
        ) : listings.length === 0 ? (
          <p className="mt-8 rounded-2xl border border-white/10 p-8 text-center text-sm text-white/55">
            This host has no active listings right now.
          </p>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => (
              <ListingPreviewCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </div>
    </main>
  )
}

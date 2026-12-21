import { createClient } from "@/lib/supabase/server"

type HostNameProfile = {
  business_name?: string | null
  firstname?: string | null
  middlename?: string | null
  lastname?: string | null
}

// A row from the public_hosts() database function
export type PublicHost = HostNameProfile & {
  id: string
  host_since: string | null
}

export function getHostDisplayName(
  profile: HostNameProfile | null | undefined,
  fallback = "Odini host"
): string {
  if (!profile) return fallback

  const businessName = profile.business_name?.trim()
  if (businessName) return businessName

  const fullName = [
    profile.firstname,
    profile.middlename,
    profile.lastname,
  ]
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part))
    .join(" ")

  return fullName || fallback
}

// Display names for listing cards, by host id. Signed-in users only.
// If names can't be loaded, the cards still show, just without a host.
export async function getHostNames(
  hostIds: string[]
): Promise<Map<string, string>> {
  if (hostIds.length === 0) return new Map()

  const supabase = await createClient()
  const { data, error } = await supabase.rpc("public_hosts", {
    p_host_ids: [...new Set(hostIds)],
  })

  if (error) {
    console.error("Unable to load host names:", error.message)
    return new Map()
  }

  return new Map(
    ((data ?? []) as PublicHost[]).map((host) => [
      host.id,
      getHostDisplayName(host),
    ])
  )
}

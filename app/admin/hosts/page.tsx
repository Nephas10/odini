import { createClient } from "@/lib/supabase/server"
import type { AdminHost } from "@/lib/admin"
import HostsView from "./HostsView"

// The admin layout has already checked that this is an admin, and
// admin_hosts() checks again inside the database.

export default async function AdminHostsPage() {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc("admin_hosts")

  if (error || !data) {
    console.error("admin_hosts failed:", error?.message)
    return (
      <main className="min-h-screen bg-[#F8F7F7]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold text-[#3D0F15]">Hosts</h1>
          <p role="alert" className="mt-4 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
            We couldn&apos;t load the hosts. Please refresh the page. If it keeps
            happening, check that the Hosts database setup has been run.
          </p>
        </div>
      </main>
    )
  }

  return <HostsView hosts={data as AdminHost[]} />
}

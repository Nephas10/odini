import { createClient } from "@/lib/supabase/server"
import type { AdminOverview } from "@/lib/admin"
import OverviewView from "./OverviewView"

// The admin layout has already checked that this is an admin, and
// admin_overview() checks again inside the database.

export default async function AdminOverviewPage() {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc("admin_overview")

  if (error || !data) {
    console.error("admin_overview failed:", error?.message)
    return (
      <main className="min-h-screen bg-[#F8F7F7]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold text-[#3D0F15]">Overview</h1>
          <p role="alert" className="mt-4 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
            We couldn&apos;t load the numbers. Please refresh the page. If it keeps
            happening, check that the admin database setup has been run.
          </p>
        </div>
      </main>
    )
  }

  return <OverviewView o={data as AdminOverview} />
}

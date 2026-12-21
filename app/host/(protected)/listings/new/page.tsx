
import Link from "next/link"
import { ArrowLeft, Sparkles } from "lucide-react"
import { getCurrentUser } from "@/lib/supabase/auth"
import ListingForm from "../_form/ListingForm"
import { createListing } from "../_form/action"

export default async function NewListingPage() {
  const user = await getCurrentUser()

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#F8F6F6]">
      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-br from-[#3D0F15] via-[#7A1F2B] to-[#8F3440]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 top-24 size-72 rounded-full border border-white/10"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 top-40 size-48 rounded-full border border-white/10"
      />

      {/* Navigation */}
      <header className="relative z-10 border-b border-white/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
          <Link
            href="/host/listings"
            className="inline-flex items-center gap-2 text-sm font-medium text-white/85 transition hover:text-white"
          >
            <ArrowLeft size={17} />
            Back to listings
          </Link>
        </div>
      </header>

      {/* Form */}
      <div className="relative z-10 mx-auto max-w-5xl px-4 pb-12 pt-8 sm:px-6 sm:pt-12">
        <div className="overflow-hidden rounded-3xl border border-white/70 bg-white shadow-[0_20px_70px_-25px_rgba(61,15,21,0.25)]">
          <ListingForm
            userId={user!.id}
            action={createListing}
          />
        </div>
      </div>
    </main>
  )
}
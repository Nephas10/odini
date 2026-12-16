
import { MapPin, Users } from "lucide-react"
import BookNowButton from "./BookNowButton"
import HostLink from "@/components/listings/HostLink"
import ListingPhotoGallery from "@/components/listings/ListingPhotoGallery"

type StayListing = {
  id: string
  host_id: string
  title: string
  description: string | null
  price: number | null
  location: string | null
  image_url: string | null
  photos?: string[] | null
  stays?: { max_guests: number | null }[] | null
}

type Props = {
  listing: StayListing
  hostName: string | null
}

export default function StayView({ listing, hostName }: Props) {
  const maxGuests = listing.stays?.[0]?.max_guests ?? null

  const price =
    listing.price !== null
      ? `K${listing.price.toLocaleString("en-ZM")}`
      : "Price on request"

  return (
    <div className="grid w-full min-w-0 grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[repeat(3,minmax(0,1fr))] lg:gap-8">

      {/* Left: details */}
      <div className="min-w-0 space-y-6 lg:col-span-2">

        {/* Photo gallery */}
        <ListingPhotoGallery
          title={listing.title}
          coverImage={listing.image_url}
          photos={listing.photos}
          badge="Stay"
        />

        {/* Title and location */}
        <div className="min-w-0">
          <h1 className="break-words text-3xl font-bold tracking-tight text-white [overflow-wrap:anywhere] sm:text-4xl">
            {listing.title}
          </h1>

          <HostLink hostId={listing.host_id} name={hostName} />

          {listing.location && (
            <p className="mt-2 flex min-w-0 items-start gap-2 text-white/50">
              <MapPin
                size={18}
                className="mt-1 shrink-0 text-[#b81228]"
              />
              <span className="min-w-0 break-words [overflow-wrap:anywhere]">
                {listing.location}
              </span>
            </p>
          )}
        </div>

        {/* Quick facts */}
        <div className="flex min-w-0 flex-wrap gap-3">
          <div className="flex max-w-full items-center gap-2 rounded-xl bg-white/5 px-4 py-3 text-sm font-medium text-white/70">
            <Users size={18} className="shrink-0 text-[#b81228]" />

            {maxGuests !== null
              ? `Up to ${maxGuests} ${
                  maxGuests === 1 ? "guest" : "guests"
                }`
              : "Guest limit not set"}
          </div>
        </div>

        {/* Description */}
        {listing.description && (
          <div className="min-w-0 max-w-full">
            <h2 className="text-lg font-semibold text-white">
              About this stay
            </h2>

            <p className="mt-2 whitespace-pre-line break-words leading-7 text-white/70 [overflow-wrap:anywhere]">
              {listing.description}
            </p>
          </div>
        )}
      </div>

      {/* Right: price and booking */}
      <aside className="w-full min-w-0 lg:sticky lg:top-6 lg:self-start">
        <div className="min-w-0">
          <p className="break-words text-2xl font-bold text-[#b81228]">
            {price}

            {listing.price !== null && (
              <span className="ml-1 text-sm font-medium text-white/50">
                / night
              </span>
            )}
          </p>

          <p className="mt-2 text-sm text-white/50">
            Booking is confirmed by the host on WhatsApp.
          </p>

          <BookNowButton listingId={listing.id} />
        </div>
      </aside>
    </div>
  )
}

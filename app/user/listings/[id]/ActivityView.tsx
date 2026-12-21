
import { Clock, Flag, MapPin, Tag, Users } from "lucide-react"
import BookNowButton from "./BookNowButton"
import HostLink from "@/components/listings/HostLink"
import ListingPhotoGallery from "@/components/listings/ListingPhotoGallery"

type ActivityListing = {
  id: string
  host_id: string
  title: string
  description: string | null
  price: number | null
  location: string | null
  image_url: string | null
  photos?: string[] | null
  activities?: {
    activity_category: string | null
    duration_minutes: number | null
    max_participants: number | null
    meeting_point: string | null
  }[] | null
}

type Props = {
  listing: ActivityListing
  hostName: string | null
}

// Turns 90 into "1 hr 30 min", 45 into "45 min", 120 into "2 hrs"
function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60

  if (hours === 0) return `${mins} min`

  const hourText = `${hours} ${hours === 1 ? "hr" : "hrs"}`

  return mins === 0 ? hourText : `${hourText} ${mins} min`
}

// Shows an activity listing. Takes data in, renders it. No fetching here.
export default function ActivityView({ listing, hostName }: Props) {
  const activity = listing.activities?.[0]

  const price =
    listing.price !== null
      ? `K${listing.price.toLocaleString("en-ZM")}`
      : "Price on request"

  return (
    <div className="grid gap-6 lg:grid-cols-3 lg:gap-8">
      {/* Left: details */}
      <div className="min-w-0 space-y-6 lg:col-span-2">
        {/* Activity photo gallery */}
        <ListingPhotoGallery
          title={listing.title}
          coverImage={listing.image_url}
          photos={listing.photos}
          badge="Activity"
        />

        {/* Title and location */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {listing.title}
          </h1>

          <HostLink hostId={listing.host_id} name={hostName} />

          {listing.location && (
            <p className="mt-2 flex items-center gap-2 text-white/50">
              <MapPin size={18} className="text-[#b81228]" />
              {listing.location}
            </p>
          )}
        </div>

        {/* Quick facts */}
        <div className="flex flex-wrap gap-3">
          {/* Duration */}
          {activity?.duration_minutes != null && (
            <div className="flex items-center gap-2 rounded-xl bg-white/5 px-4 py-3 text-sm font-medium text-white/70">
              <Clock size={18} className="text-[#b81228]" />
              {formatDuration(activity.duration_minutes)}
            </div>
          )}

          {/* Maximum participants */}
          {activity?.max_participants != null && (
            <div className="flex items-center gap-2 rounded-xl bg-white/5 px-4 py-3 text-sm font-medium text-white/70">
              <Users size={18} className="text-[#b81228]" />
              Up to {activity.max_participants}{" "}
              {activity.max_participants === 1
                ? "person"
                : "people"}
            </div>
          )}

          {/* Activity category */}
          {activity?.activity_category && (
            <div className="flex items-center gap-2 rounded-xl bg-white/5 px-4 py-3 text-sm font-medium capitalize text-white/70">
              <Tag size={18} className="text-[#b81228]" />
              {activity.activity_category}
            </div>
          )}
        </div>

        {/* Meeting point */}
        {activity?.meeting_point && (
          <div className="flex items-start gap-3 rounded-xl border border-white/10 p-4">
            <Flag
              size={20}
              className="mt-0.5 shrink-0 text-[#b81228]"
            />

            <div>
              <p className="text-sm font-semibold text-white">
                Meeting point
              </p>

              <p className="mt-1 text-sm text-white/70">
                {activity.meeting_point}
              </p>
            </div>
          </div>
        )}

        {/* Description */}
        {listing.description && (
          <div>
            <h2 className="text-lg font-semibold text-white">
              About this activity
            </h2>

            <p className="mt-2 whitespace-pre-line leading-7 text-white/70">
              {listing.description}
            </p>
          </div>
        )}
      </div>

      {/* Right: Price and booking */}
      <aside className="lg:sticky lg:top-6 lg:self-start">
        <div>
          {/* Activity price */}
          <p className="text-2xl font-bold text-[#b81228]">
            {price}

            {listing.price !== null && (
              <span className="ml-1 text-sm font-medium text-white/50">
                / person
              </span>
            )}
          </p>

          {/* Booking explanation */}
          <p className="mt-2 text-sm text-white/50">
            Booking is confirmed by the host on WhatsApp.
          </p>

          {/* Booking action */}
          <BookNowButton listingId={listing.id} />
        </div>
      </aside>
    </div>
  )
}

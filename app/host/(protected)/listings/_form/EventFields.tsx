
import type { EventRow } from "./fields"
import { Input, Section } from "./ui"
import {
  Ticket,
  CalendarDays,
  MapPin,
  Users,
} from "lucide-react"

type Props = {
  defaults?: Partial<EventRow>
  errors?: Record<string, string>
  ticketsSold?: number
}

const EVENT_TYPES = [
  "Concert",
  "Festival",
  "Party",
  "Comedy show",
  "Conference",
  "Sports",
  "Exhibition",
  "Workshop",
]

const AGE_OPTIONS = ["All ages", "12+", "16+", "18+", "21+"]

// Convert saved timestamp to a date-time picker value in Zambian time.
function toPickerValue(iso?: string | null) {
  if (!iso) return ""

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lusaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(iso))

  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? ""

  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`
}

export default function EventFields({
  defaults = {},
  errors,
  ticketsSold = 0,
}: Props) {
  return (
    <>
      {/* 1. Event information */}
      <Section
        title="Event details"
        description="Introduce your event and tell guests where they will experience it."
      >
        <div className="flex items-center gap-3 rounded-xl bg-[#F7EDEF] p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#7A1F2B]">
            <MapPin size={21} />
          </div>

          <div>
            <p className="text-sm font-semibold text-[#3D0F15]">
              Event information
            </p>
            <p className="mt-0.5 text-xs text-[#3D0F15]/65">
              Help guests discover what your event is about.
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            name="event_type"
            label="Type of event"
            list="event-type-options"
            placeholder="e.g. Concert"
            hint="Choose a category or enter your own."
            defaultValue={defaults.event_type ?? ""}
            errors={errors}
          />

          <Input
            name="venue_name"
            label="Venue"
            placeholder="e.g. Showgrounds Amphitheatre"
            hint="Where will the event take place?"
            defaultValue={defaults.venue_name ?? ""}
            errors={errors}
          />
        </div>

        <datalist id="event-type-options">
          {EVENT_TYPES.map((type) => (
            <option key={type} value={type} />
          ))}
        </datalist>
      </Section>

      {/* 2. Event schedule */}
      <Section
        title="Date and time"
        description="Set the event schedule so guests know when to arrive."
      >
        <div className="flex items-center gap-3 rounded-xl bg-[#F7EDEF] p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#7A1F2B]">
            <CalendarDays size={21} />
          </div>

          <div>
            <p className="text-sm font-semibold text-[#3D0F15]">
              Event schedule
            </p>
            <p className="mt-0.5 text-xs text-[#3D0F15]/65">
              All times are displayed in Zambian time.
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            name="event_time"
            label="Event starts"
            type="datetime-local"
            required
            defaultValue={toPickerValue(defaults.event_time)}
            errors={errors}
          />

          <Input
            name="end_time"
            label="Event ends"
            type="datetime-local"
            defaultValue={toPickerValue(defaults.end_time)}
            errors={errors}
          />
        </div>
      </Section>

      {/* 3. Tickets and entry */}
      <Section
        title="Tickets and entry"
        description="Set your attendance capacity and any age restrictions."
      >
        <div className="flex items-center gap-3 rounded-xl bg-[#F7EDEF] p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#7A1F2B]">
            <Ticket size={21} />
          </div>

          <div>
            <p className="text-sm font-semibold text-[#3D0F15]">
              Ticket information
            </p>
            <p className="mt-0.5 text-xs text-[#3D0F15]/65">
              Manage how many guests can attend.
            </p>
          </div>
        </div>

        {ticketsSold > 0 && (
          <div className="flex items-start gap-3 rounded-xl border border-[#D4A64A]/30 bg-amber-50 p-4">
            <Users
              size={18}
              className="mt-0.5 shrink-0 text-[#8A6A1F]"
            />
            <div>
              <p className="text-sm font-semibold text-[#3D0F15]">
                Existing bookings
              </p>
              <p className="mt-1 text-xs leading-relaxed text-gray-600">
                {ticketsSold} tickets have already been booked. Your event
                capacity cannot be reduced below this number.
              </p>
            </div>
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            name="capacity"
            label="Total ticket capacity"
            type="number"
            min={Math.max(1, ticketsSold)}
            max={100000}
            inputMode="numeric"
            required
            placeholder="e.g. 500"
            hint={
              ticketsSold > 0
                ? `${ticketsSold} already booked.`
                : "The total number of people who can attend."
            }
            defaultValue={defaults.capacity ?? ""}
            errors={errors}
          />

          <Input
            name="age_restriction"
            label="Age restriction"
            list="age-options"
            placeholder="e.g. 18+"
            hint="Leave empty if there is no age restriction."
            defaultValue={defaults.age_restriction ?? ""}
            errors={errors}
          />
        </div>

        <datalist id="age-options">
          {AGE_OPTIONS.map((age) => (
            <option key={age} value={age} />
          ))}
        </datalist>
      </Section>
    </>
  )
}

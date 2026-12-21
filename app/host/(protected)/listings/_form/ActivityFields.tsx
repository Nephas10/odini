
import { DAYS, type ActivityRow } from "./fields"
import { CheckChips, Field, Input, Section, TextArea } from "./ui"
import {
  Compass,
  CalendarDays,
  ShieldCheck,
} from "lucide-react"

type Props = {
  defaults?: Partial<ActivityRow>
  errors?: Record<string, string>
}

const CATEGORIES = [
  "Safari",
  "Boat cruise",
  "Adventure",
  "Cultural tour",
  "Hiking",
  "Food & drink",
  "Class / workshop",
  "Sightseeing",
]

export default function ActivityFields({
  defaults = {},
  errors,
}: Props) {
  return (
    <>
      {/* 1. Activity information */}
      <Section
        title="Activity details"
        description="Describe the experience you're offering and how guests will participate."
      >
        <div className="flex items-center gap-3 rounded-xl bg-[#F7EDEF] p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#7A1F2B]">
            <Compass size={21} />
          </div>

          <div>
            <p className="text-sm font-semibold text-[#3D0F15]">
              The experience
            </p>
            <p className="mt-0.5 text-xs text-[#3D0F15]/65">
              Help guests understand what they'll be signing up for.
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Input
            name="activity_category"
            label="Activity category"
            list="activity-category-options"
            placeholder="e.g. Boat cruise"
            hint="Choose a category or enter your own."
            defaultValue={defaults.activity_category ?? ""}
            errors={errors}
          />

          <Input
            name="duration_minutes"
            label="Duration (minutes)"
            type="number"
            min={1}
            max={10080}
            inputMode="numeric"
            placeholder="e.g. 90"
            hint="90 minutes = 1.5 hours."
            defaultValue={defaults.duration_minutes ?? ""}
            errors={errors}
          />

          <Input
            name="max_participants"
            label="Maximum group size"
            type="number"
            min={1}
            max={1000}
            inputMode="numeric"
            placeholder="e.g. 12"
            hint="Maximum guests per session."
            defaultValue={defaults.max_participants ?? ""}
            errors={errors}
          />
        </div>

        <datalist id="activity-category-options">
          {CATEGORIES.map((category) => (
            <option key={category} value={category} />
          ))}
        </datalist>

        <Input
          name="meeting_point"
          label="Meeting point"
          required
          placeholder="e.g. Main gate, Mosi-oa-Tunya National Park"
          hint="Give guests a clear location where they should meet."
          defaultValue={defaults.meeting_point ?? ""}
          errors={errors}
        />
      </Section>

      {/* 2. Availability */}
      <Section
        title="When it runs"
        description="Tell guests which days and times they can experience this activity."
      >
        <div className="flex items-center gap-3 rounded-xl bg-[#F7EDEF] p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#7A1F2B]">
            <CalendarDays size={21} />
          </div>

          <div>
            <p className="text-sm font-semibold text-[#3D0F15]">
              Activity schedule
            </p>
            <p className="mt-0.5 text-xs text-[#3D0F15]/65">
              Set the days and available starting times.
            </p>
          </div>
        </div>

        <Field
          label="Available days"
          hint="Select the days this activity operates. Leave all unticked if it runs every day."
        >
          <CheckChips
            name="available_days"
            options={DAYS}
            defaultValues={defaults.available_days ?? []}
          />
        </Field>

        <div className="border-t border-gray-100 pt-5">
          <Input
            name="start_times"
            label="Available start times"
            placeholder="e.g. 08:00, 14:30"
            hint="Enter times using the 24-hour format. Separate multiple times with commas."
            defaultValue={(defaults.start_times ?? []).join(", ")}
            errors={errors}
          />
        </div>
      </Section>

      {/* 3. Guest preparation and safety */}
      <Section
        title="Before guests come"
        description="Give guests the information they need to prepare for the experience."
      >
        <div className="flex items-center gap-3 rounded-xl bg-[#F7EDEF] p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#7A1F2B]">
            <ShieldCheck size={21} />
          </div>

          <div>
            <p className="text-sm font-semibold text-[#3D0F15]">
              Guest preparation and safety
            </p>
            <p className="mt-0.5 text-xs text-[#3D0F15]/65">
              Set expectations and communicate important safety information.
            </p>
          </div>
        </div>

        <div className="sm:max-w-xs">
          <Input
            name="min_age"
            label="Minimum age"
            type="number"
            min={0}
            max={99}
            inputMode="numeric"
            placeholder="e.g. 12"
            hint="Leave empty if all ages are welcome."
            defaultValue={defaults.min_age ?? ""}
            errors={errors}
          />
        </div>

        <TextArea
          name="what_to_bring"
          label="What to bring or know"
          rows={4}
          placeholder="e.g. Comfortable shoes, sunscreen and water. Moderate fitness needed."
          defaultValue={defaults.what_to_bring ?? ""}
          errors={errors}
        />

        <TextArea
          name="safety_info"
          label="Safety information"
          rows={4}
          placeholder="e.g. Life jackets provided. A trained guide stays with the group throughout."
          defaultValue={defaults.safety_info ?? ""}
          errors={errors}
        />
      </Section>
    </>
  )
}


import {
  AMENITIES,
  type StayRow,
} from "./fields"

import {
  CheckChips,
  Field,
  Input,
  Section,
  TextArea,
} from "./ui"

import {
  BedDouble,
  Clock3,
  Sparkles,
} from "lucide-react"

type Props = {
  defaults?: Partial<StayRow>
  errors?: Record<string, string>
}

export default function StayFields({
  defaults = {},
  errors,
}: Props) {
  return (
    <>
      {/* 1. Accommodation capacity */}
      <Section
        title="Rooms and guests"
        description="Tell guests about your accommodation and how many people you can host."
      >
        <div className="flex items-center gap-3 rounded-xl bg-[#F7EDEF] p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#7A1F2B]">
            <BedDouble size={21} />
          </div>

          <div>
            <p className="text-sm font-semibold text-[#3D0F15]">
              Accommodation details
            </p>
            <p className="mt-0.5 text-xs text-[#3D0F15]/65">
              Help guests understand your available space.
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            name="max_guests"
            label="Maximum guests"
            type="number"
            min={1}
            max={100}
            inputMode="numeric"
            required
            placeholder="e.g. 6"
            hint="The maximum number of people per booking."
            defaultValue={defaults.max_guests ?? ""}
            errors={errors}
          />

          <Input
            name="available_rooms"
            label="Rooms available"
            type="number"
            min={0}
            max={500}
            inputMode="numeric"
            placeholder="e.g. 4"
            hint="How many rooms or units you can book out."
            defaultValue={defaults.available_rooms ?? ""}
            errors={errors}
          />

          <Input
            name="bedrooms"
            label="Bedrooms"
            type="number"
            min={0}
            max={100}
            inputMode="numeric"
            placeholder="e.g. 3"
            defaultValue={defaults.bedrooms ?? ""}
            errors={errors}
          />

          <Input
            name="bathrooms"
            label="Bathrooms"
            type="number"
            min={0}
            max={100}
            inputMode="numeric"
            placeholder="e.g. 2"
            defaultValue={defaults.bathrooms ?? ""}
            errors={errors}
          />
        </div>
      </Section>

      {/* 2. Check-in information */}
      <Section
        title="Check-in and stay length"
        description="Set expectations for arrival, departure and minimum booking duration."
      >
        <div className="flex items-center gap-3 rounded-xl bg-[#F7EDEF] p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#7A1F2B]">
            <Clock3 size={21} />
          </div>

          <div>
            <p className="text-sm font-semibold text-[#3D0F15]">
              Guest schedule
            </p>
            <p className="mt-0.5 text-xs text-[#3D0F15]/65">
              Let guests know when they can arrive and leave.
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Input
            name="check_in_time"
            label="Check-in from"
            type="time"
            defaultValue={defaults.check_in_time?.slice(0, 5) ?? ""}
            errors={errors}
          />

          <Input
            name="check_out_time"
            label="Check-out by"
            type="time"
            defaultValue={defaults.check_out_time?.slice(0, 5) ?? ""}
            errors={errors}
          />

          <Input
            name="duration_nights"
            label="Minimum nights"
            type="number"
            min={1}
            max={60}
            inputMode="numeric"
            placeholder="e.g. 2"
            hint="Leave empty for no minimum."
            defaultValue={defaults.duration_nights ?? ""}
            errors={errors}
          />
        </div>
      </Section>

      {/* 3. Amenities and guest policies */}
      <Section
        title="What guests get"
        description="Highlight the amenities and important information guests should know before booking."
      >
        <div className="flex items-center gap-3 rounded-xl bg-[#F7EDEF] p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#7A1F2B]">
            <Sparkles size={21} />
          </div>

          <div>
            <p className="text-sm font-semibold text-[#3D0F15]">
              Guest experience
            </p>
            <p className="mt-0.5 text-xs text-[#3D0F15]/65">
              Show what makes your accommodation worth visiting.
            </p>
          </div>
        </div>

        <Field
          label="Amenities"
          hint="Select all the facilities and services available to guests."
        >
          <CheckChips
            name="amenities"
            options={AMENITIES}
            defaultValues={defaults.amenities ?? []}
          />
        </Field>

        <div className="border-t border-gray-100 pt-5">
          <TextArea
            name="house_rules"
            label="House rules"
            rows={4}
            placeholder="e.g. No smoking indoors. Quiet hours after 22:00. No parties."
            defaultValue={defaults.house_rules ?? ""}
            errors={errors}
          />
        </div>

        <TextArea
          name="extra_charges"
          label="Additional charges"
          rows={3}
          hint="Disclose any additional costs guests may incur beyond the nightly price."
          placeholder="e.g. Cleaning fee K150 per stay. Tourism levy included."
          defaultValue={defaults.extra_charges ?? ""}
          errors={errors}
        />
      </Section>
    </>
  )
}

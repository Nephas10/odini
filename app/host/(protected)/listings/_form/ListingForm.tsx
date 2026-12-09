
"use client"

import {
  useActionState,
  useEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from "react"

import {
  BedDouble,
  CalendarDays,
  Compass,
  ArrowLeft,
  ArrowRight,
  Check,
  ClipboardList,
  ImagePlus,
  ShieldCheck,
  Save,
  Send,
  Eye,
  MapPin,
  Wallet,
  Tag,
  Image as ImageIcon,
} from "lucide-react"

import {
  DEFAULT_CANCELLATION_TERMS,
  LISTING_TYPES,
  type ActivityRow,
  type EventRow,
  type ListingRow,
  type ListingType,
  type StayRow,
} from "./fields"

import type { ListingFormState } from "./action"
import { Field, Input, Section, TextArea } from "./ui"
import PhotoUploader from "./PhotoUploader"
import StayFields from "./StayFields"
import EventFields from "./EventFields"
import ActivityFields from "./ActivityFields"

type Props = {
  userId: string
  action: (
    state: ListingFormState,
    formData: FormData
  ) => Promise<ListingFormState>
  defaults?: Partial<ListingRow> & {
    details?: Partial<StayRow & EventRow & ActivityRow>
  }
  lockedType?: ListingType
  ticketsSold?: number
}

type ReviewData = {
  title: string
  description: string
  location: string
  price: string
  photos: string[]
}

const TYPE_ICONS = {
  stay: BedDouble,
  event: CalendarDays,
  activity: Compass,
}

const PRICE_LABEL: Record<ListingType, string> = {
  stay: "Price per night (K)",
  event: "Price per ticket (K)",
  activity: "Price per person (K)",
}

const TOWNS = [
  "Lusaka",
  "Livingstone",
  "Ndola",
  "Kitwe",
  "Kabwe",
  "Chipata",
  "Siavonga",
  "Solwezi",
  "Kasama",
  "Mongu",
  "Kafue",
]

const STEPS = [
  {
    number: "01",
    title: "Category",
    description: "Choose your listing type",
    icon: ClipboardList,
  },
  {
    number: "02",
    title: "Basics",
    description: "Title, location and photos",
    icon: ImagePlus,
  },
  {
    number: "03",
    title: "Details",
    description: "Specific information",
    icon: Compass,
  },
  {
    number: "04",
    title: "Guest information",
    description: "Policies and accessibility",
    icon: ShieldCheck,
  },
  {
    number: "05",
    title: "Review",
    description: "Check before publishing",
    icon: Eye,
  },
]

export default function ListingForm({
  userId,
  action,
  defaults = {},
  lockedType,
  ticketsSold,
}: Props) {
  const [state, formAction] = useActionState(action, {})
  const [isPending, startTransition] = useTransition()

  const [type, setType] = useState<ListingType>(
    lockedType ?? defaults.listing_type ?? "stay"
  )

  const [step, setStep] = useState(lockedType ? 2 : 1)

  const [review, setReview] = useState<ReviewData>({
    title: defaults.title ?? "",
    description: defaults.description ?? "",
    location: defaults.location ?? "",
    price: defaults.price != null ? String(defaults.price) : "",
    photos: defaults.photos ?? [],
  })

  const topRef = useRef<HTMLDivElement>(null)
  const formRef = useRef<HTMLFormElement>(null)

  const errors = state.errors
  const details = defaults.details ?? {}

  const currentStep = lockedType ? step - 1 : step
  const totalSteps = lockedType ? 4 : 5
  const progress = (currentStep / totalSteps) * 100

  const selectedOption = LISTING_TYPES.find(
    (option) => option.value === type
  )

  useEffect(() => {
    if (errors && Object.keys(errors).length > 0) {
      const errorFields = Object.keys(errors)

      const basicsFields = [
        "title",
        "description",
        "location",
        "price",
        "photos",
      ]

      const guestFields = [
        "cancellation_terms",
        "accessibility_info",
      ]

      let errorStep = 3

      if (errorFields.includes("listing_type")) {
        errorStep = 1
      } else if (
        errorFields.some((field) => basicsFields.includes(field))
      ) {
        errorStep = 2
      } else if (
        errorFields.some((field) => guestFields.includes(field))
      ) {
        errorStep = 4
      }

      setStep(lockedType && errorStep === 1 ? 2 : errorStep)
    }

    if (state.error) {
      topRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      })
    }
  }, [state, errors, lockedType])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const submitter = (event.nativeEvent as SubmitEvent)
      .submitter as HTMLButtonElement | null

    const formData = new FormData(event.currentTarget, submitter)

    startTransition(() => formAction(formData))
  }

  function captureReview() {
    if (!formRef.current) return

    const formData = new FormData(formRef.current)

    setReview({
      title: String(formData.get("title") ?? ""),
      description: String(formData.get("description") ?? ""),
      location: String(formData.get("location") ?? ""),
      price: String(formData.get("price") ?? ""),
      photos: formData.getAll("photos").map(String),
    })
  }

  function nextStep() {
    if (step === 4) {
      captureReview()
    }

    setStep((current) => Math.min(current + 1, 5))

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    })
  }

  function previousStep() {
    setStep((current) => {
      if (lockedType && current === 2) return 2
      return Math.max(current - 1, 1)
    })

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    })
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className="space-y-6"
    >
      <div ref={topRef} className="scroll-mt-28" />

      {/* Error message */}
      {state.error && (
        <div
          role="alert"
          className="mx-4 mt-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:mx-6"
        >
          <ShieldCheck size={19} className="mt-0.5 shrink-0" />
          <p>{state.error}</p>
        </div>
      )}

      {/* Header and progress */}
      <div className="border-b border-gray-100 px-5 py-6 sm:px-8 sm:py-8">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#A77A35]">
              ODINI HOST WORKSPACE
            </p>

            <h2 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
              {lockedType ? "Update your listing" : "Create a listing"}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Step {currentStep} of {totalSteps}
            </p>
          </div>

          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#F7EDEF] text-[#7A1F2B]">
            {(() => {
              const Icon = STEPS[step - 1].icon
              return <Icon size={23} />
            })()}
          </div>
        </div>

        <div className="mt-6 h-2 overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#7A1F2B] to-[#D4A64A] transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-5 grid grid-cols-5 gap-2">
          {STEPS.map((item, index) => {
            const actualStep = index + 1
            const completed = actualStep < step
            const active = actualStep === step
            const hiddenStep = lockedType && actualStep === 1

            return (
              <div
                key={item.number}
                className={hiddenStep ? "hidden" : "min-w-0"}
              >
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <span
                    className={`flex size-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                      completed
                        ? "bg-[#7A1F2B] text-white"
                        : active
                          ? "bg-[#F7EDEF] text-[#7A1F2B] ring-1 ring-[#7A1F2B]"
                          : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    {completed ? <Check size={14} /> : item.number}
                  </span>

                  <span
                    className={`hidden truncate text-[11px] font-semibold sm:block ${
                      active ? "text-[#7A1F2B]" : "text-gray-400"
                    }`}
                  >
                    {item.title}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <input type="hidden" name="listing_type" value={type} />

      <div className="px-4 pb-5 sm:px-6 sm:pb-8">

        {/* STEP 1: CATEGORY */}
        <div hidden={step !== 1}>
          <Section
            title="What are you listing?"
            description="Choose the category that best describes what you're offering."
          >
            <div className="grid gap-4 sm:grid-cols-3">
              {LISTING_TYPES.map((option) => {
                const Icon = TYPE_ICONS[option.value]
                const selected = option.value === type

                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setType(option.value)}
                    aria-pressed={selected}
                    className={`group relative flex min-h-44 flex-col rounded-2xl border-2 p-5 text-left transition-all duration-200 ${
                      selected
                        ? "border-[#7A1F2B] bg-[#F7EDEF] shadow-md"
                        : "border-gray-200 bg-white hover:border-[#7A1F2B]/40 hover:bg-gray-50"
                    }`}
                  >
                    {selected && (
                      <span className="absolute right-4 top-4 flex size-6 items-center justify-center rounded-full bg-[#7A1F2B] text-white">
                        <Check size={14} strokeWidth={3} />
                      </span>
                    )}

                    <div
                      className={`flex size-14 items-center justify-center rounded-2xl ${
                        selected
                          ? "bg-[#7A1F2B] text-white"
                          : "bg-gray-100 text-gray-500 group-hover:bg-[#F7EDEF] group-hover:text-[#7A1F2B]"
                      }`}
                    >
                      <Icon size={27} />
                    </div>

                    <h3 className="mt-5 font-bold text-gray-900">
                      {option.label}
                    </h3>

                    <p className="mt-1 text-xs leading-relaxed text-gray-500">
                      {option.hint}
                    </p>
                  </button>
                )
              })}
            </div>

            {errors?.listing_type && (
              <p className="mt-3 text-xs text-red-600">
                {errors.listing_type}
              </p>
            )}
          </Section>
        </div>

        {/* STEP 2: BASICS */}
        <div hidden={step !== 2}>
          <Section
            title="The basics"
            description="Give guests a clear first impression of your offering."
          >
            <Input
              name="title"
              label="Title"
              required
              maxLength={100}
              placeholder={
                type === "stay"
                  ? "e.g. Riverside Lodge with Pool"
                  : type === "event"
                    ? "e.g. Lusaka Jazz Night"
                    : "e.g. Sunset Boat Cruise on the Zambezi"
              }
              defaultValue={defaults.title ?? ""}
              errors={errors}
            />

            <TextArea
              name="description"
              label="Description"
              rows={5}
              placeholder="What makes it special? What will guests experience?"
              defaultValue={defaults.description ?? ""}
              errors={errors}
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                name="location"
                label="Location"
                required
                list="town-options"
                placeholder="e.g. Lusaka"
                hint="Town or area. Guests filter listings by this."
                defaultValue={defaults.location ?? ""}
                errors={errors}
              />

              <Input
                name="price"
                label={PRICE_LABEL[type]}
                type="number"
                min={0}
                inputMode="numeric"
                required
                placeholder="e.g. 500"
                defaultValue={defaults.price ?? ""}
                errors={errors}
              />
            </div>

            <datalist id="town-options">
              {TOWNS.map((town) => (
                <option key={town} value={town} />
              ))}
            </datalist>

            <Field label="Photos" required error={undefined}>
              <PhotoUploader
                userId={userId}
                defaultPhotos={defaults.photos ?? []}
                error={errors?.photos}
              />
            </Field>
          </Section>
        </div>

        {/* STEP 3: CATEGORY DETAILS */}
        <div hidden={step !== 3}>
          <div hidden={type !== "stay"}>
            <StayFields defaults={details} errors={errors} />
          </div>

          <div hidden={type !== "event"}>
            <EventFields
              defaults={details}
              errors={errors}
              ticketsSold={ticketsSold}
            />
          </div>

          <div hidden={type !== "activity"}>
            <ActivityFields defaults={details} errors={errors} />
          </div>
        </div>

        {/* STEP 4: GUEST INFORMATION */}
        <div hidden={step !== 4}>
          <Section
            title="Before guests book"
            description="Help guests understand your policies and accessibility arrangements."
          >
            <TextArea
              name="cancellation_terms"
              label="Cancellation and refund terms"
              required
              rows={3}
              defaultValue={
                defaults.cancellation_terms ?? DEFAULT_CANCELLATION_TERMS
              }
              errors={errors}
            />

            <TextArea
              name="accessibility_info"
              label="Accessibility"
              rows={2}
              placeholder="e.g. Ground-floor rooms, step-free entrance. Not suitable for wheelchairs: steep path to the river."
              defaultValue={defaults.accessibility_info ?? ""}
              errors={errors}
            />
          </Section>
        </div>

        {/* STEP 5: FINAL REVIEW */}
        <div hidden={step !== 5}>
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#A77A35]">
              FINAL CHECK
            </p>

            <h3 className="mt-2 text-xl font-bold text-gray-900">
              Review your listing
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Make sure everything looks right before publishing.
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            {/* Cover photo */}
            <div className="relative aspect-[16/8] overflow-hidden bg-[#F7EDEF]">
              {review.photos[0] ? (
                <img
                  src={review.photos[0]}
                  alt="Listing cover"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 text-[#7A1F2B]/60">
                  <ImageIcon size={38} />
                  <span className="text-sm font-medium">
                    No cover photo added
                  </span>
                </div>
              )}

              <div className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-[#7A1F2B] shadow-sm">
                {selectedOption?.label ?? type}
              </div>
            </div>

            {/* Listing summary */}
            <div className="space-y-5 p-5 sm:p-6">
              <div>
                <h4 className="text-xl font-bold text-gray-900">
                  {review.title || "Your listing title"}
                </h4>

                <div className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                  <MapPin size={16} className="text-[#7A1F2B]" />
                  {review.location || "Location not entered"}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 rounded-xl bg-[#F7EDEF] px-4 py-3 text-[#7A1F2B]">
                  <Wallet size={18} />
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-wide">
                      {PRICE_LABEL[type]}
                    </p>
                    <p className="font-bold">
                      {review.price
                        ? `K ${Number(review.price).toLocaleString("en-ZM")}`
                        : "Not entered"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-xl bg-gray-50 px-4 py-3 text-gray-600">
                  <Tag size={18} />
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-wide">
                      Category
                    </p>
                    <p className="font-bold">
                      {selectedOption?.label ?? type}
                    </p>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-4">
                <p className="text-xs font-bold uppercase tracking-wide text-gray-400">
                  Description
                </p>

                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-gray-600">
                  {review.description || "No description added."}
                </p>
              </div>

              <div className="border-t border-gray-100 pt-4">
                <p className="text-xs font-bold uppercase tracking-wide text-gray-400">
                  Photos
                </p>

                <div className="mt-3 flex items-center gap-2">
                  <ImagePlus size={17} className="text-[#7A1F2B]" />
                  <span className="text-sm text-gray-600">
                    {review.photos.length} photo
                    {review.photos.length === 1 ? "" : "s"} added
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#D4A64A]/30 bg-[#D4A64A]/10 p-4">
            <ShieldCheck
              size={19}
              className="mt-0.5 shrink-0 text-[#98702E]"
            />

            <p className="text-xs leading-relaxed text-gray-700">
              Please check your listing details carefully. By publishing,
              you confirm that the information provided is accurate and
              that your listing complies with ODINI's terms.
            </p>
          </div>
        </div>

        {/* Navigation */}
        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {step > (lockedType ? 2 : 1) && (
              <button
                type="button"
                onClick={previousStep}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-600 transition hover:border-[#7A1F2B]/30 hover:bg-[#F7EDEF] hover:text-[#7A1F2B] sm:w-auto"
              >
                <ArrowLeft size={16} />
                Back
              </button>
            )}
          </div>

          {step < 5 ? (
            <button
              type="button"
              onClick={nextStep}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#7A1F2B] px-8 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#5E1721] sm:w-auto"
            >
              Next
              <ArrowRight size={16} />
            </button>
          ) : (
            <div className="flex w-full flex-col-reverse gap-3 sm:w-auto sm:flex-row">
              <button
                type="submit"
                name="intent"
                value="draft"
                disabled={isPending}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#7A1F2B]/30 bg-white px-6 py-3 text-sm font-semibold text-[#7A1F2B] transition hover:bg-[#F7EDEF] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Save size={16} />
                Save as draft
              </button>

              <button
                type="submit"
                name="intent"
                value="publish"
                disabled={isPending}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#7A1F2B] px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#5E1721] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send size={16} />
                {isPending ? "Saving..." : "Publish listing"}
              </button>
            </div>
          )}
        </div>
      </div>
    </form>
  )
}

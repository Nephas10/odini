import type { ReactNode } from "react"
import Image from "next/image"
import {
  Bookmark,
  CalendarDays,
  Check,
  ChevronLeft,
  MapPin,
  Minus,
  Plus,
} from "lucide-react"

// The app screens shown inside the landing page phone. Each one takes `t`,
// how far through that step the visitor has scrolled (0 to 1), and plays
// its action from it. Sizes are in em so the screens scale with the phone.

type ScreenProps = { t: number }

const EMAIL = "you@email.com"
const PRICE = 250

// 0 before `from`, 1 after `to`, and in between while scrolling
export function between(t: number, from: number, to: number) {
  return Math.min(1, Math.max(0, (t - from) / (to - from)))
}

// When the finger presses the button that leads to the next screen
const isPressed = (t: number) => t > 0.67 && t < 0.8

function Tap({ show }: { show: boolean }) {
  return (
    <span
      className={`absolute left-1/2 top-1/2 size-[3.4em] -translate-x-1/2 -translate-y-1/2 rounded-full border-[0.2em] border-white bg-white/40 transition duration-200 ${
        show ? "scale-100 opacity-100" : "scale-[1.8] opacity-0"
      }`}
    />
  )
}

function ActionButton({ t, children }: { t: number; children: ReactNode }) {
  return (
    <div
      className={`relative rounded-[0.9em] bg-[#e8365d] py-[0.85em] text-center font-bold text-black transition-transform duration-200 ${
        isPressed(t) ? "scale-95" : ""
      }`}
    >
      {children}
      <Tap show={isPressed(t)} />
    </div>
  )
}

function Field({ label, value, active }: { label: string; value: string; active: boolean }) {
  return (
    <div>
      <p className="text-[0.8em] text-white/70">{label}</p>
      <div
        className={`mt-[0.35em] flex h-[3em] items-center rounded-[0.8em] border px-[0.9em] ${
          active ? "border-[#e8365d]" : "border-white/20"
        }`}
      >
        {value}
        {active && <span className="ml-[0.1em] h-[1.2em] w-[0.12em] bg-[#e8365d]" />}
      </div>
    </div>
  )
}

export function LoginScreen({ t }: ScreenProps) {
  const email = EMAIL.slice(0, Math.round(between(t, 0.04, 0.34) * EMAIL.length))
  const password = "•".repeat(Math.round(between(t, 0.38, 0.6) * 9))

  return (
    <div className="flex h-full flex-col justify-center px-[1.6em]">
      <div className="relative size-[4.6em] overflow-hidden rounded-[1.2em] border border-white/20">
        <Image src="/odini.jpeg" alt="" fill sizes="80px" className="object-cover" />
      </div>
      <p className="mt-[0.7em] text-[2em] font-black leading-none tracking-tight">
        Welcome back
      </p>

      <div className="mt-[1.8em] space-y-[1em]">
        <Field label="Email" value={email} active={t < 0.36} />
        <Field label="Password" value={password} active={t >= 0.36 && t < 0.64} />
        <ActionButton t={t}>Log in</ActionButton>
        <div className="rounded-[0.9em] border border-white/25 py-[0.85em] text-center font-semibold">
          Continue with Google
        </div>
      </div>
    </div>
  )
}

const FEED = [
  { type: "Stay", title: "Poolside lodge weekend", place: "Livingstone", price: "K1,200 / night", image: "/landing/app-stay.jpg" },
  { type: "Activity", title: "Sunset game drive", place: "South Luangwa", price: "K650 / person", image: "/landing/app-activity.jpg" },
  { type: "Event", title: "Confetti Nights", place: "Lusaka", price: `K${PRICE} / ticket`, image: "/landing/app-event.jpg" },
]

export function ExploreScreen({ t }: ScreenProps) {
  return (
    <div className="h-full overflow-hidden">
      <div className="relative z-10 bg-black px-[1.2em] pb-[0.9em] pt-[3.4em]">
        <p className="text-[1.7em] font-black leading-none tracking-tight">Explore</p>
        <div className="mt-[0.8em] flex gap-[0.4em] text-[0.8em] font-semibold">
          {["All", "Stays", "Events", "Activities"].map((label, index) => (
            <span
              key={label}
              className={`rounded-full px-[0.9em] py-[0.4em] ${
                index === 0 ? "bg-[#e8365d] text-black" : "border border-white/30"
              }`}
            >
              {label}
            </span>
          ))}
        </div>
      </div>

      <div
        className="space-y-[1.2em] px-[1.2em]"
        style={{ transform: `translateY(${-between(t, 0.08, 0.6) * 15}em)` }}
      >
        {FEED.map((item, index) => (
          <div key={item.title} className="relative">
            <div className="relative h-[12em] overflow-hidden rounded-[1.1em]">
              <Image src={item.image} alt="" fill sizes="340px" className="object-cover" />
              <span className="absolute left-[0.7em] top-[0.7em] rounded-full bg-black/75 px-[0.8em] py-[0.25em] text-[0.75em] font-bold">
                {item.type}
              </span>
              <Bookmark className="absolute right-[0.8em] top-[0.8em] size-[1.3em]" />
            </div>
            <p className="mt-[0.5em] font-bold leading-tight">{item.title}</p>
            <p className="text-[0.85em] text-white/70">
              {item.place}, {item.price}
            </p>
            {index === FEED.length - 1 && <Tap show={isPressed(t)} />}
          </div>
        ))}
      </div>
    </div>
  )
}

export function ListingScreen({ t }: ScreenProps) {
  return (
    <div className="relative h-full overflow-hidden">
      <div style={{ transform: `translateY(${-between(t, 0.15, 0.55) * 7}em)` }}>
        <div className="relative h-[21em]">
          <Image src="/landing/app-event.jpg" alt="" fill sizes="340px" className="object-cover" />
          <span className="absolute left-[1em] top-[3.4em] flex size-[2.4em] items-center justify-center rounded-full bg-black/70">
            <ChevronLeft className="size-[1.4em]" />
          </span>
        </div>

        <div className="px-[1.3em] pt-[1.1em]">
          <p className="text-[2em] font-black leading-none tracking-tight">Confetti Nights</p>
          <p className="mt-[0.5em] text-[0.9em] text-white/70">
            Hosted by <span className="font-bold text-white">Your favourite promoter</span>
          </p>

          <div className="mt-[1.1em] space-y-[0.6em] text-[0.95em]">
            <p className="flex items-center gap-[0.6em]">
              <CalendarDays className="size-[1.2em] text-[#FF8CA5]" /> Saturday, 20:00
            </p>
            <p className="flex items-center gap-[0.6em]">
              <MapPin className="size-[1.2em] text-[#FF8CA5]" /> Lusaka
            </p>
          </div>

          <p className="mt-[1.3em] font-bold">About this event</p>
          <p className="mt-[0.3em] text-[0.95em] leading-relaxed text-white/75">
            One stage, three DJs and more confetti than is sensible. Doors open
            at eight. Wear something you can dance in.
          </p>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 bg-black px-[1.3em] pb-[2.2em] pt-[0.9em]">
        <p className="mb-[0.6em] text-[1.2em] font-black">
          K{PRICE} <span className="text-[0.7em] font-medium text-white/70">/ ticket</span>
        </p>
        <ActionButton t={t}>Get tickets</ActionButton>
      </div>
    </div>
  )
}

export function BookingScreen({ t }: ScreenProps) {
  const tickets = t > 0.22 ? 2 : 1
  const hasPaymentMethod = t > 0.46

  return (
    <div className="flex h-full flex-col px-[1.3em] pb-[2.2em] pt-[3.6em]">
      <p className="text-[1.8em] font-black leading-none tracking-tight">Your tickets</p>
      <p className="mt-[0.4em] text-[0.9em] text-white/70">Confetti Nights, Saturday 20:00</p>

      <p className="mt-[2em] font-bold">Tickets</p>
      <div className="mt-[0.7em] flex items-center gap-[1.1em]">
        <span className="flex size-[2.8em] items-center justify-center rounded-full border border-white/25">
          <Minus className="size-[1.1em]" />
        </span>
        <span className="w-[1em] text-center text-[1.8em] font-black">{tickets}</span>
        <span className="relative flex size-[2.8em] items-center justify-center rounded-full border border-white/25">
          <Plus className="size-[1.1em]" />
          <Tap show={t > 0.15 && t < 0.28} />
        </span>
      </div>

      <p className="mt-[1.8em] font-bold">How would you like to pay?</p>
      <div className="mt-[0.7em] space-y-[0.6em]">
        {["Mobile money", "Card"].map((method, index) => {
          const selected = index === 0 && hasPaymentMethod
          return (
            <div
              key={method}
              className={`relative flex items-center justify-between rounded-[0.9em] border px-[1em] py-[0.9em] ${
                selected ? "border-[#e8365d] bg-[#e8365d]/15" : "border-white/20"
              }`}
            >
              {method}
              <span
                className={`flex size-[1.4em] items-center justify-center rounded-full ${
                  selected ? "bg-[#e8365d] text-black" : "border border-white/40"
                }`}
              >
                {selected && <Check className="size-[0.95em]" strokeWidth={4} />}
              </span>
              {index === 0 && <Tap show={t > 0.39 && t < 0.52} />}
            </div>
          )
        })}
      </div>

      <div className="mt-auto flex items-baseline justify-between pb-[0.9em]">
        <span className="text-white/70">
          K{PRICE} × {tickets}
        </span>
        <span className="text-[1.7em] font-black">K{PRICE * tickets}</span>
      </div>
      <ActionButton t={t}>Request tickets</ActionButton>
    </div>
  )
}

export function BookedScreen({ t }: ScreenProps) {
  const arrived = t > 0.12

  return (
    <div className="flex h-full flex-col justify-center px-[1.3em]">
      <div className="overflow-hidden rounded-[1.5em] bg-white text-black">
        <div className="relative h-[13em]">
          <Image src="/landing/app-event.jpg" alt="" fill sizes="340px" className="object-cover" />
          <span
            className={`absolute -bottom-[1.6em] right-[1.2em] flex size-[4em] items-center justify-center rounded-full bg-[#e8365d] transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none ${
              arrived ? "scale-100" : "scale-0"
            }`}
          >
            <Check className="size-[2em]" strokeWidth={3.5} />
          </span>
        </div>
        <div className="p-[1.3em]">
          <p className="w-[7em] text-[1.9em] font-black leading-[0.95] tracking-tight">
            Your event is booked
          </p>
          <div className="mt-[1.3em] space-y-[0.5em] border-t-2 border-dashed border-black/25 pt-[1.1em] text-[0.95em]">
            {[
              ["Event", "Confetti Nights"],
              ["When", "Saturday, 20:00"],
              ["Tickets", "2"],
              ["Total", `K${PRICE * 2}`],
            ].map(([label, value]) => (
              <p key={label} className="flex justify-between">
                <span className="text-black/65">{label}</span>
                <span className="font-bold">{value}</span>
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

"use client"

import { useState } from "react"
import Link from "next/link"
import { MapPin, Pause, Play } from "lucide-react"

export type HostCard = {
  id: string
  name: string
  location: string | null
  // A very small photo: stretched over the card, it comes out softly blurred
  blurredPhoto: string | null
}

type Props = {
  title: string
  hosts: HostCard[]
}

// Enough cards to fill a very wide screen before the row repeats
const MIN_CARDS_PER_LOOP = 7

function Card({ host, isCopy }: { host: HostCard; isCopy: boolean }) {
  return (
    <Link
      href={`/host/${host.id}`}
      tabIndex={isCopy ? -1 : undefined}
      className="group relative isolate flex h-48 w-[19rem] shrink-0 flex-col justify-end overflow-hidden rounded-[3rem] bg-[#7A1F2B] p-7 text-white outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-white sm:h-64 sm:w-[30rem] sm:rounded-[4rem] sm:p-10"
    >
      {host.blurredPhoto && (
        <img
          src={host.blurredPhoto}
          alt=""
          className="absolute inset-0 -z-20 h-full w-full scale-110 object-cover transition-transform duration-500 group-hover:scale-125 motion-reduce:transition-none"
        />
      )}
      <span className="absolute inset-0 -z-10 bg-linear-to-t from-black/80 via-black/45 to-black/10" />

      <span className="line-clamp-2 text-balance break-words text-3xl font-black leading-[0.95] tracking-[-0.04em] sm:text-5xl">
        {host.name}
      </span>
      {host.location && (
        <span className="mt-2 flex items-center gap-1.5 text-base font-semibold sm:mt-3 sm:text-lg">
          <MapPin className="size-[1.1em] shrink-0" />
          <span className="truncate">{host.location}</span>
        </span>
      )}
    </Link>
  )
}

function Row({
  hosts,
  reverse = false,
  isPaused,
}: {
  hosts: HostCard[]
  reverse?: boolean
  isPaused: boolean
}) {
  // Repeat a short list until it fills the row
  const times = Math.ceil(MIN_CARDS_PER_LOOP / hosts.length)
  const loop = Array.from({ length: times }, () => hosts).flat()

  return (
    <div className="landing-marquee hide-scrollbar overflow-hidden motion-reduce:overflow-x-auto">
      {/* Two identical halves: moving by exactly one half loops seamlessly */}
      <div
        className="landing-marquee-track flex w-max"
        style={{
          animationDuration: `${loop.length * 7}s`,
          animationDirection: reverse ? "reverse" : "normal",
          animationPlayState: isPaused ? "paused" : undefined,
        }}
      >
        {[0, 1].map((half) => (
          <div
            key={half}
            aria-hidden={half === 1}
            className="flex gap-3 pr-3 sm:gap-5 sm:pr-5"
          >
            {loop.map((host, index) => {
              const isCopy = half === 1 || index >= hosts.length
              return (
                <div key={`${host.id}-${index}`} aria-hidden={isCopy}>
                  <Card host={host} isCopy={isCopy} />
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}

// Two rows of hosts that never stop moving, in opposite directions
export default function HostMarquee({ title, hosts }: Props) {
  const [isPaused, setIsPaused] = useState(false)

  // Each host appears in one row, unless there are too few to split
  const half = Math.ceil(hosts.length / 2)
  const canSplit = hosts.length >= 6
  const top = canSplit ? hosts.slice(0, half) : hosts
  const bottom = canSplit ? hosts.slice(half) : [...hosts].reverse()

  return (
    <section
      aria-labelledby="hosts-title"
      className="overflow-hidden bg-[#FF8CA5] py-20 text-black sm:py-28"
    >
      <div className="mb-10 flex items-end justify-between gap-4 px-4 sm:mb-14 sm:px-8">
        <h2
          id="hosts-title"
          className="text-balance text-5xl font-black leading-[0.9] tracking-[-0.05em] sm:text-7xl lg:text-8xl"
        >
          {title}
        </h2>
        <button
          type="button"
          onClick={() => setIsPaused((paused) => !paused)}
          aria-label={isPaused ? "Play moving hosts" : "Pause moving hosts"}
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-black text-white transition-colors hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black motion-reduce:hidden"
        >
          {isPaused ? <Play size={18} /> : <Pause size={18} />}
        </button>
      </div>

      <div className="space-y-3 sm:space-y-5">
        <Row hosts={top} isPaused={isPaused} />
        <Row hosts={bottom} reverse isPaused={isPaused} />
      </div>
    </section>
  )
}

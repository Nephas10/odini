"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import {
  between,
  BookedScreen,
  BookingScreen,
  ExploreScreen,
  ListingScreen,
  LoginScreen,
} from "./PhoneScreens"

type Props = {
  isLoggedIn: boolean
}

const STEPS = [
  {
    title: "log in.",
    text: "Use your email or Google. Takes seconds.",
    Screen: LoginScreen,
  },
  {
    title: "look around.",
    text: "Stays, events and activities across Zambia, in one feed.",
    Screen: ExploreScreen,
  },
  {
    title: "pick your plan.",
    text: "The date, the place, the price and who's hosting.",
    Screen: ListingScreen,
  },
  {
    title: "lock it in.",
    text: "Choose your tickets and how you want to pay.",
    Screen: BookingScreen,
  },
  {
    title: "you're going.",
    text: "Your booking waits in your account. Go get ready.",
    Screen: BookedScreen,
  },
]

const LAST = STEPS.length - 1

// The section is several screens tall, and its content sticks in place while
// the visitor scrolls through it. How far they've scrolled drives the phone.
export default function PhoneStory({ isLoggedIn }: Props) {
  const sectionRef = useRef<HTMLElement>(null)
  // 0 to STEPS.length: the whole part is the step, the rest is progress in it
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let frame = 0

    function measure() {
      frame = 0
      const section = sectionRef.current
      if (!section) return

      const distance = section.offsetHeight - window.innerHeight
      const scrolled = -section.getBoundingClientRect().top / distance
      const next = Math.min(1, Math.max(0, scrolled)) * STEPS.length

      setProgress(
        reducedMotion.matches
          ? // One still picture per step, nothing sliding
            Math.min(LAST, Math.floor(next)) + 0.65
          : // Rounded so tiny scrolls don't redraw the phone
            Math.round(next * 100) / 100
      )
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(measure)
    }

    schedule()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
    }
  }, [])

  const step = Math.min(LAST, Math.floor(progress))
  const t = progress - step

  // The end of each step slides the next screen in
  const slide = step === LAST ? 0 : between(t, 0.8, 1)
  const position = step + slide * slide * (3 - 2 * slide)
  const active = Math.round(position)

  return (
    <section
      ref={sectionRef}
      aria-labelledby="phone-story-title"
      className="relative h-[600svh] bg-[#e8365d] text-black"
    >
      <h2 id="phone-story-title" className="sr-only">
        From login to booked
      </h2>

      <div className="sticky top-0 flex h-svh flex-col items-center gap-5 overflow-hidden px-4 pb-5 pt-6 md:grid md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] md:gap-8 md:px-8 md:py-6">
        <div className="w-full md:self-center">
          {/* All steps share one grid cell, and only the active one shows */}
          <ol className="grid">
            {STEPS.map(({ title, text }, index) => (
              <li
                key={title}
                className={`col-start-1 row-start-1 transition duration-300 motion-reduce:transition-none ${
                  index === active
                    ? "translate-y-0 opacity-100"
                    : index < active
                      ? "-translate-y-6 opacity-0"
                      : "translate-y-6 opacity-0"
                }`}
              >
                <h3 className="text-[min(13vw,4rem)] font-black leading-[0.85] tracking-[-0.06em] md:text-[min(9.5vw,9rem)]">
                  {title}
                </h3>
                <p className="mt-3 max-w-md text-base font-semibold leading-snug md:mt-7 md:text-xl">
                  {text}
                </p>
              </li>
            ))}
          </ol>

          <div className="mt-4 flex max-w-md gap-1.5 md:mt-10" aria-hidden="true">
            {STEPS.map(({ title }, index) => (
              <span key={title} className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/20">
                <span
                  className="block h-full origin-left bg-black"
                  style={{ transform: `scaleX(${between(progress, index, index + 1)})` }}
                />
              </span>
            ))}
          </div>

          <Link
            href={isLoggedIn ? "/user" : "/auth/signup"}
            className="mt-10 hidden min-h-14 items-center rounded-full bg-black px-8 font-bold text-white transition-colors hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black md:inline-flex"
          >
            {isLoggedIn ? "Open my account" : "Create your account"}
          </Link>
        </div>

        {/* The phone. Its font size follows its height, and everything inside
            is sized in em, so the whole thing scales to fit the screen. */}
        <div
          aria-hidden="true"
          className="relative h-[45em] w-[21.6em] shrink-0 select-none rounded-[3.2em] bg-black p-[0.55em] text-[length:calc(min(100svh-13.5rem,44rem)/45)] leading-normal text-white shadow-[0_2.5em_4em_-1.5em_rgb(0_0_0/0.55),inset_0_0_0_0.14em_rgb(255_255_255/0.35)] md:justify-self-center md:text-[length:calc(min(100svh-4rem,50rem,74vw)/45)]"
        >
          <span className="absolute -right-[0.2em] top-[11em] h-[4.5em] w-[0.25em] rounded-r bg-black" />

          <div className="relative h-full overflow-hidden rounded-[2.7em] bg-black">
            <div
              className="flex h-full"
              style={{ transform: `translateX(${-position * 100}%)` }}
            >
              {STEPS.map(({ title, Screen }, index) => (
                <div key={title} className="h-full w-full shrink-0">
                  <Screen t={index < step ? 1 : index > step ? 0 : t} />
                </div>
              ))}
            </div>

            {/* Camera and home bar stay put while the screens move */}
            <span className="absolute left-1/2 top-[0.8em] h-[1.6em] w-[6em] -translate-x-1/2 rounded-full bg-black" />
            <span className="absolute bottom-[0.6em] left-1/2 h-[0.3em] w-[7em] -translate-x-1/2 rounded-full bg-white/80" />
          </div>
        </div>
      </div>
    </section>
  )
}

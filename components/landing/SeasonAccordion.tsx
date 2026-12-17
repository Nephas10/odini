"use client"

import { useState } from "react"
import Image from "next/image"

const SEASONS = [
  {
    name: "green",
    months: "January to April",
    text: "Rain on the roof, everything in colour. Slow weekends and lodge days.",
    image: "/landing/season-green.jpg",
    position: "object-[58%_50%]",
  },
  {
    name: "cool",
    months: "May to August",
    text: "Clear skies, cold mornings, fire pits after dark. Safari weather.",
    image: "/landing/season-cool.jpg",
    position: "object-[74%_30%]",
  },
  {
    name: "hot",
    months: "September to November",
    text: "Long gold evenings. Pools, rivers and anything with shade.",
    image: "/landing/season-hot.jpg",
    position: "object-[48%_50%]",
  },
  {
    name: "festive",
    months: "All of December",
    text: "Everyone is home and every night has a plan. Get your ticket early.",
    image: "/landing/season-festive.jpg",
    position: "object-[30%_50%]",
  },
]

// Photo panels: side by side and opening on hover on larger screens,
// stacked and opening on tap on phones.
export default function SeasonAccordion() {
  const [open, setOpen] = useState(0)

  return (
    <section
      aria-labelledby="seasons-title"
      className="bg-black pb-3 pt-20 text-white sm:pt-28"
    >
      <h2
        id="seasons-title"
        className="text-balance px-4 text-5xl font-black leading-[0.9] tracking-[-0.05em] sm:px-8 sm:text-7xl lg:text-8xl"
      >
        every season has a scene.
      </h2>

      <div className="mt-10 flex flex-col gap-2 px-2 sm:mt-14 md:h-[min(66svh,760px)] md:flex-row md:gap-3 md:px-3">
        {SEASONS.map((season, index) => {
          const isOpen = open === index

          return (
            <article
              key={season.name}
              // Mouse only: on touch, the tap on the button opens the panel
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setOpen(index)
              }}
              className={`relative isolate min-w-0 overflow-hidden rounded-3xl transition-[height,flex-grow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:h-auto md:basis-0 ${
                isOpen ? "h-[26rem] md:grow-[5]" : "h-24 md:grow"
              }`}
            >
              <Image
                src={season.image}
                alt=""
                fill
                sizes="(min-width: 768px) 65vw, 100vw"
                className={`-z-10 object-cover ${season.position}`}
              />
              <div
                className={`absolute inset-0 -z-10 bg-linear-to-t from-black/85 via-black/10 to-transparent transition-opacity duration-500 ${
                  isOpen ? "opacity-100" : "opacity-70"
                }`}
              />

              <div className="absolute inset-x-0 bottom-0 p-5 md:p-3 lg:p-6">
                <h3 className="text-5xl font-black leading-none tracking-[-0.05em] md:text-[clamp(1.35rem,3.1vw,3.5rem)]">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpen(index)}
                    onFocus={() => setOpen(index)}
                    className="cursor-pointer text-left outline-none after:absolute after:inset-0 after:-top-[100vh] focus-visible:underline focus-visible:decoration-[#e8365d] focus-visible:decoration-4 focus-visible:underline-offset-8"
                  >
                    {season.name}
                  </button>
                </h3>

                {/* Opens by height, so the name rests at the bottom when closed */}
                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-500 motion-reduce:transition-none ${
                    isOpen
                      ? "grid-rows-[1fr] opacity-100 delay-150"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="w-[min(24rem,78vw)] pt-3">
                      <p className="text-base font-bold">{season.months}</p>
                      <p className="mt-1 text-base leading-snug text-white/85">
                        {season.text}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

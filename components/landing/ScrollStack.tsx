"use client"

import { Children, useEffect, useRef, type ReactNode } from "react"

type Props = {
  children: ReactNode
}

// Cards stick in place as the visitor scrolls, and each one shrinks and fades
// away while the next slides over it.
export default function ScrollStack({ children }: Props) {
  const listRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let frame = 0

    function update() {
      frame = 0
      const items = Array.from(listRef.current?.children ?? []) as HTMLElement[]

      items.forEach((item, index) => {
        const card = item.firstElementChild as HTMLElement | null
        const next = items[index + 1]
        if (!card || !next) return

        // 0 when the next card enters the screen, 1 when it covers this one
        const stuckAt = parseFloat(getComputedStyle(next).top) || 0
        const travelled = window.innerHeight - next.getBoundingClientRect().top
        const covered = Math.min(
          1,
          Math.max(0, travelled / (window.innerHeight - stuckAt))
        )
        const amount = reducedMotion.matches ? 0 : covered

        card.style.transform = `scale(${1 - amount * 0.14})`
        card.style.opacity = String(1 - amount * amount)
      })
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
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

  return (
    <ul ref={listRef} className="space-y-[14svh]">
      {Children.map(children, (child) => (
        <li className="sticky top-[8svh] h-[84svh] max-h-[52rem]">
          <div className="h-full">{child}</div>
        </li>
      ))}
    </ul>
  )
}

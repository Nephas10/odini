"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import Image, { getImageProps } from "next/image"
import { Pause, Play } from "lucide-react"
import { createLiquidGlass, type Point } from "./liquidGlass"

// `focus` is the part of the photo to keep when it's cropped (0 to 1)
const PHOTOS = [
  { src: "/landing/hero-party.jpg", focus: { x: 0.5, y: 0.6 } },
  { src: "/landing/hero-stay.jpg", focus: { x: 0.45, y: 0.5 } },
  { src: "/landing/hero-safari.jpg", focus: { x: 0.45, y: 0.5 } },
]

const SWAP_MS = 3000
const REST_MS = 4000

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)"

function subscribeToReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

function loadPhoto(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const { props } = getImageProps({ src, alt: "", fill: true, sizes: "100vw" })
    const image = new window.Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error(`Could not load ${src}`))
    if (props.sizes) image.sizes = props.sizes
    if (props.srcSet) image.srcset = props.srcSet
    image.src = props.src
  })
}

// The hero's background photos. They swap on a timer, or from wherever the
// visitor clicks. Without WebGL, the first photo simply stays.
export default function LiquidHeroPhotos() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pausedRef = useRef(false)
  const [isReady, setIsReady] = useState(false)

  const prefersReducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false
  )
  const [pausedByVisitor, setPausedByVisitor] = useState<boolean | null>(null)
  const isPaused = pausedByVisitor ?? prefersReducedMotion

  useEffect(() => {
    pausedRef.current = isPaused
  }, [isPaused])

  useEffect(() => {
    const canvas = canvasRef.current
    const glass = canvas && createLiquidGlass(canvas)
    if (!canvas || !glass) return

    let disposed = false
    let loaded = false
    let visible = true
    let frame = 0
    let last = 0
    let current = 0
    // Milliseconds into the rest or the swap
    let rested = 0
    let swapped = 0
    let swapping = false
    let hasDrawn = false
    let stir = 0
    let center: Point = { x: 0, y: 0 }
    let pointer: Point | null = null

    const nextPhoto = () => (current + 1) % PHOTOS.length

    function startSwap(at: Point) {
      if (!loaded || swapping) return
      swapping = true
      swapped = 0
      center = at
    }

    function tick(now: number) {
      frame = requestAnimationFrame(tick)
      // Long gaps (a hidden tab, a busy page) don't skip the animation ahead
      const elapsed = Math.min(now - last, 50)
      last = now

      if (!swapping) {
        if (pausedRef.current) return
        rested += elapsed
        if (rested >= REST_MS) {
          startSwap({ x: canvas!.clientWidth * 0.74, y: canvas!.clientHeight * 0.3 })
        }
        return
      }

      swapped += elapsed
      stir *= Math.exp(-elapsed / 450)
      if (pointer) {
        // The ball leans towards the pointer
        const follow = 1 - Math.exp(-elapsed / 700)
        center = {
          x: center.x + (pointer.x - center.x) * follow,
          y: center.y + (pointer.y - center.y) * follow,
        }
      }

      const progress = Math.min(1, swapped / SWAP_MS)
      glass!.draw({
        from: current,
        to: nextPhoto(),
        progress,
        center,
        time: now / 1000,
        stir,
      })
      hasDrawn = true

      if (progress === 1) {
        current = nextPhoto()
        swapping = false
        rested = 0
      }
    }

    function updateRunning() {
      cancelAnimationFrame(frame)
      if (!loaded || !visible || disposed) return
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }

    function toPoint(event: PointerEvent | MouseEvent): Point {
      const box = canvas!.getBoundingClientRect()
      return { x: event.clientX - box.left, y: event.clientY - box.top }
    }

    function handleClick(event: MouseEvent) {
      startSwap(toPoint(event))
    }

    function handleMove(event: PointerEvent) {
      if (event.pointerType !== "mouse") return
      const next = toPoint(event)
      if (pointer) {
        const moved = Math.hypot(next.x - pointer.x, next.y - pointer.y)
        stir = Math.min(1, stir + moved / 900)
      }
      pointer = next
    }

    function handleLeave() {
      pointer = null
    }

    function handleContextLost() {
      // Hand back to the plain photo underneath
      disposed = true
      cancelAnimationFrame(frame)
      canvas!.style.display = "none"
      setIsReady(false)
    }

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      updateRunning()
    })
    visibility.observe(canvas)

    // Between swaps nothing is drawn, so a new size needs a fresh picture
    const resize = new ResizeObserver(() => {
      if (!hasDrawn || swapping || disposed) return
      glass.draw({ from: current, to: current, progress: 0, center, time: 0, stir: 0 })
    })
    resize.observe(canvas)

    canvas.addEventListener("click", handleClick)
    canvas.addEventListener("pointermove", handleMove)
    canvas.addEventListener("pointerleave", handleLeave)
    canvas.addEventListener("webglcontextlost", handleContextLost)

    Promise.all(PHOTOS.map(({ src }) => loadPhoto(src)))
      .then((images) => {
        if (disposed) return
        images.forEach((image, index) => glass.addPhoto(image, PHOTOS[index].focus))
        loaded = true
        setIsReady(true)
        updateRunning()
      })
      .catch((error: Error) => console.error("Hero photos:", error.message))

    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      visibility.disconnect()
      resize.disconnect()
      canvas.removeEventListener("click", handleClick)
      canvas.removeEventListener("pointermove", handleMove)
      canvas.removeEventListener("pointerleave", handleLeave)
      canvas.removeEventListener("webglcontextlost", handleContextLost)
      glass.dispose()
    }
  }, [])

  const [first] = PHOTOS

  return (
    <>
      <Image
        src={first.src}
        alt=""
        fill
        preload
        sizes="100vw"
        className="landing-hero-photo -z-10 object-cover"
        style={{ objectPosition: `${first.focus.x * 100}% ${first.focus.y * 100}%` }}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 -z-10 h-full w-full"
      />

      {isReady && (
        <button
          type="button"
          onClick={() => setPausedByVisitor(!isPaused)}
          aria-label={isPaused ? "Play background photos" : "Pause background photos"}
          className="absolute right-4 top-24 flex size-11 items-center justify-center rounded-full bg-black/40 text-white transition-colors hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-8 sm:top-28"
        >
          {isPaused ? <Play size={18} /> : <Pause size={18} />}
        </button>
      )}
    </>
  )
}

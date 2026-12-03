
"use client"

import { useRef, useState } from "react"
import { ChevronLeft, ChevronRight, Images } from "lucide-react"
import { LISTING_TYPE_BADGE_CLASS } from "./listingTypeBadge"

type Props = {
  title: string
  coverImage?: string | null
  photos?: string[] | null
  badge?: string
}

export default function ListingPhotoGallery({
  title,
  coverImage,
  photos,
  badge,
}: Props) {
  // Keep the cover photo first, then add any other photos.
  // Remove empty URLs and duplicates.
  const images = Array.from(
    new Set(
      [coverImage, ...(photos ?? [])].filter(
        (url): url is string =>
          typeof url === "string" && url.trim().length > 0
      )
    )
  )

  const imagesKey = images.join("|")

  const [activeSelection, setActiveSelection] = useState({
    imagesKey,
    index: 0,
  })

  const activeIndex =
    activeSelection.imagesKey === imagesKey
      ? activeSelection.index
      : 0

  const touchStartX = useRef<number | null>(null)
  const thumbnailListRef = useRef<HTMLDivElement | null>(null)

  const nextPhoto = () => {
    if (images.length < 2) return

    setActiveSelection((current) => {
      const currentIndex =
        current.imagesKey === imagesKey ? current.index : 0

      return {
        imagesKey,
        index: (currentIndex + 1) % images.length,
      }
    })
  }

  const previousPhoto = () => {
    if (images.length < 2) return

    setActiveSelection((current) => {
      const currentIndex =
        current.imagesKey === imagesKey ? current.index : 0

      return {
        imagesKey,
        index: (currentIndex - 1 + images.length) % images.length,
      }
    })
  }

  const handleTouchEnd = (endX: number) => {
    if (touchStartX.current === null) return

    const difference = touchStartX.current - endX
    touchStartX.current = null

    if (Math.abs(difference) < 50) return

    if (difference > 0) {
      nextPhoto()
    } else {
      previousPhoto()
    }
  }

  const activePhoto = images[activeIndex] ?? images[0]

  return (
    <div className="flex w-full min-w-0 max-w-full flex-col gap-2">

      {/* Main photo */}
      <div
        className="group relative aspect-[4/3] max-h-[50vh] w-full min-w-0 overflow-hidden rounded-2xl bg-black sm:aspect-video sm:max-h-96"
        style={{ touchAction: "pan-y" }}
        onTouchStart={(event) => {
          touchStartX.current =
            event.touches[0]?.clientX ?? null
        }}
        onTouchEnd={(event) => {
          const endX = event.changedTouches[0]?.clientX

          if (endX !== undefined) {
            handleTouchEnd(endX)
          }
        }}
        onTouchCancel={() => {
          touchStartX.current = null
        }}
      >
        {activePhoto ? (
          <img
            src={activePhoto}
            alt={`${title} - photo ${activeIndex + 1}`}
            draggable={false}
            className="block h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-white/40">
            <Images size={38} />
            <p className="text-sm">Photo coming soon</p>
          </div>
        )}

        {/* Listing category */}
        {badge && (
          <span
            className={`${LISTING_TYPE_BADGE_CLASS} absolute left-4 top-4 px-3 py-1 text-sm font-medium shadow-sm`}
          >
            {badge}
          </span>
        )}

        {/* Navigation controls */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={previousPhoto}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 text-gray-900 shadow transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ChevronLeft size={22} />
            </button>

            <button
              type="button"
              onClick={nextPhoto}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 text-gray-900 shadow transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ChevronRight size={22} />
            </button>

            {/* Photo counter */}
            <span className="absolute right-4 top-4 rounded-full bg-black/65 px-3 py-1.5 text-xs font-medium text-white">
              {activeIndex + 1} / {images.length}
            </span>
          </>
        )}
      </div>

      {/* Thumbnail navigation */}
      {images.length > 1 && (
        <div
          role="group"
          aria-label="Photo thumbnails"
          className="flex w-full min-w-0 max-w-full items-center gap-2"
        >
          {images.length > 5 && (
            <button
              type="button"
              onClick={() =>
                thumbnailListRef.current?.scrollBy({
                  left: -160,
                  behavior: "smooth",
                })
              }
              aria-label="Scroll thumbnails left"
              className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black text-white/70 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white md:flex"
            >
              <ChevronLeft size={16} />
            </button>
          )}

          <div
            ref={thumbnailListRef}
            className="hide-scrollbar min-w-0 flex-1 overscroll-x-contain overflow-x-auto overflow-y-hidden py-1"
          >
            <div className="flex w-max snap-x gap-2">
              {images.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() =>
                    setActiveSelection({ imagesKey, index })
                  }
                  aria-label={`View photo ${index + 1}`}
                  aria-pressed={activeIndex === index}
                  className={`h-16 w-20 shrink-0 snap-start overflow-hidden rounded-xl border-2 transition-transform duration-150 ease-out hover:z-10 hover:scale-[1.02] focus-visible:z-10 focus-visible:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:h-20 sm:w-24 ${
                    activeIndex === index
                      ? "border-[#b81228] opacity-100"
                      : "border-transparent opacity-65 hover:opacity-100"
                  }`}
                >
                  <img
                    src={image}
                    alt=""
                    draggable={false}
                    className="block h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {images.length > 5 && (
            <button
              type="button"
              onClick={() =>
                thumbnailListRef.current?.scrollBy({
                  left: 160,
                  behavior: "smooth",
                })
              }
              aria-label="Scroll thumbnails right"
              className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black text-white/70 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white md:flex"
            >
              <ChevronRight size={16} />
            </button>
          )}
        </div>
      )}
    </div>
  )
}

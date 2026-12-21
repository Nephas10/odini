
"use client"

import { useRef, useState } from "react"
import {
  ImagePlus,
  Loader2,
  Star,
  X,
  Images,
  CheckCircle2,
} from "lucide-react"
import { createClient } from "@/lib/supabase/supabase"

const BUCKET = "listing-photos"
const MAX_PHOTOS = 8
const MAX_BYTES = 5 * 1024 * 1024
const ALLOWED = ["image/jpeg", "image/png", "image/webp"]

type Props = {
  userId: string
  defaultPhotos?: string[]
  error?: string
}

export default function PhotoUploader({
  userId,
  defaultPhotos = [],
  error,
}: Props) {
  const [photos, setPhotos] = useState<string[]>(defaultPhotos)
  const [uploading, setUploading] = useState(0)
  const [message, setMessage] = useState("")
  const fileInput = useRef<HTMLInputElement>(null)

  const spaceLeft = MAX_PHOTOS - photos.length

  async function handleFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return

    setMessage("")

    const files = Array.from(fileList)
    const skipped: string[] = []

    const valid = files.filter((file) => {
      if (!ALLOWED.includes(file.type)) {
        skipped.push(`${file.name} isn't a JPG, PNG or WebP photo`)
        return false
      }

      if (file.size > MAX_BYTES) {
        skipped.push(`${file.name} is bigger than 5 MB`)
        return false
      }

      return true
    })

    const toUpload = valid.slice(0, spaceLeft)

    if (valid.length > toUpload.length) {
      skipped.push(`only ${MAX_PHOTOS} photos are allowed per listing`)
    }

    if (toUpload.length > 0) {
      const supabase = createClient()
      setUploading(toUpload.length)

      const results = await Promise.all(
        toUpload.map(async (file) => {
          const ext =
            file.type === "image/png"
              ? "png"
              : file.type === "image/webp"
                ? "webp"
                : "jpg"

          const path = `${userId}/${crypto.randomUUID()}.${ext}`

          const { error: uploadError } = await supabase.storage
            .from(BUCKET)
            .upload(path, file, {
              cacheControl: "31536000",
              upsert: false,
            })

          if (uploadError) {
            console.error("Photo upload failed:", uploadError.message)
            skipped.push(`${file.name} couldn't be uploaded`)
            return null
          }

          return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
        })
      )

      setPhotos((current) => [
        ...current,
        ...results.filter((url): url is string => !!url),
      ])

      setUploading(0)
    }

    if (skipped.length > 0) {
      setMessage(`Skipped: ${skipped.join("; ")}.`)
    }

    if (fileInput.current) {
      fileInput.current.value = ""
    }
  }

  function remove(url: string) {
    setPhotos((current) => current.filter((photo) => photo !== url))
  }

  function makeCover(url: string) {
    setPhotos((current) => [
      url,
      ...current.filter((photo) => photo !== url),
    ])
  }

  return (
    <div className="space-y-4">
      {/* Ordered photo URLs submitted with the form */}
      {photos.map((url) => (
        <input key={url} type="hidden" name="photos" value={url} />
      ))}

      {/* Upload information */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
          <Images size={17} className="text-[#7A1F2B]" />
          Listing gallery
        </div>

        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
          {photos.length} / {MAX_PHOTOS} photos
        </span>
      </div>

      {/* Photo gallery */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {photos.map((url, index) => (
          <div
            key={url}
            className="group relative aspect-[4/3] min-w-0 overflow-hidden rounded-2xl border border-gray-200 bg-gray-100"
          >
            <img
              src={url}
              alt={`Listing photo ${index + 1}`}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />

            {/* Image overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/10 opacity-70 transition group-hover:opacity-100" />

            {index === 0 ? (
              <span className="absolute left-2 top-2 inline-flex items-center gap-1.5 rounded-full bg-[#D4A64A] px-2.5 py-1 text-[11px] font-bold text-[#3D0F15] shadow-sm">
                <Star size={11} fill="currentColor" />
                Cover photo
              </span>
            ) : (
              <button
                type="button"
                onClick={() => makeCover(url)}
                className="absolute left-2 top-2 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-semibold text-white opacity-100 backdrop-blur-sm transition hover:bg-[#D4A64A] hover:text-[#3D0F15] sm:opacity-0 sm:group-hover:opacity-100"
              >
                Make cover
              </button>
            )}

            <button
              type="button"
              onClick={() => remove(url)}
              aria-label={`Remove photo ${index + 1}`}
              className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/65 text-white shadow-sm backdrop-blur-sm transition hover:bg-red-600"
            >
              <X size={15} />
            </button>

            {index === 0 && (
              <div className="absolute bottom-2 left-2 flex items-center gap-1.5 text-[11px] font-medium text-white">
                <CheckCircle2 size={13} />
                Main listing image
              </div>
            )}
          </div>
        ))}

        {/* Upload tile */}
        {spaceLeft > 0 && (
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            disabled={uploading > 0}
            className={`flex aspect-[4/3] min-w-0 flex-col items-center justify-center rounded-2xl border-2 border-dashed p-3 text-center transition-all disabled:cursor-wait ${
              error
                ? "border-red-300 bg-red-50/50 text-red-600"
                : "border-[#7A1F2B]/25 bg-[#F7EDEF]/40 text-[#7A1F2B] hover:border-[#7A1F2B] hover:bg-[#F7EDEF]"
            }`}
          >
            {uploading > 0 ? (
              <>
                <Loader2 size={26} className="mb-2 animate-spin" />
                <span className="text-sm font-semibold">
                  Uploading {uploading}...
                </span>
                <span className="mt-1 text-xs opacity-70">
                  Please wait
                </span>
              </>
            ) : (
              <>
                <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-white shadow-sm">
                  <ImagePlus size={22} />
                </div>
                <span className="text-sm font-semibold">
                  {photos.length === 0 ? "Add photos" : "Add more photos"}
                </span>
                <span className="mt-1 text-xs opacity-70">
                  {spaceLeft} remaining
                </span>
              </>
            )}
          </button>
        )}
      </div>

      <input
        ref={fileInput}
        type="file"
        accept={ALLOWED.join(",")}
        multiple
        className="hidden"
        onChange={(event) => handleFiles(event.target.files)}
      />

      {/* Upload guidance */}
      <div className="rounded-xl bg-gray-50 px-4 py-3">
        <p className="text-xs leading-relaxed text-gray-500">
          Upload up to 8 photos in JPG, PNG or WebP format. Each photo must be
          5 MB or smaller. Your first photo will be displayed as the main
          listing image.
        </p>
      </div>

      {error && (
        <p className="text-xs font-medium text-red-600">{error}</p>
      )}

      {message && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-800">
          {message}
        </p>
      )}
    </div>
  )
}

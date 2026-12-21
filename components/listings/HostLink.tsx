import Link from "next/link"

type Props = {
  hostId: string
  // Null when the name couldn't be loaded (or the visitor is logged out)
  name: string | null | undefined
}

// "Hosted by ..." line for listing detail pages
export default function HostLink({ hostId, name }: Props) {
  if (!name) return null

  return (
    <p className="mt-2 break-words text-sm text-white/60 [overflow-wrap:anywhere]">
      Hosted by{" "}
      <Link
        href={`/host/${hostId}`}
        className="font-semibold text-white transition-colors hover:text-[#FF8CA5] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e8365d]"
      >
        {name}
      </Link>
    </p>
  )
}

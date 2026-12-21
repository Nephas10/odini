"use client"

import { setListingSaved } from "@/app/user/saved/action"
import SaveToggleButton from "@/components/saved/SaveToggleButton"

type Props = {
  listingId: string
  initialSaved?: boolean
}

export default function SaveListingButton({
  listingId,
  initialSaved = false,
}: Props) {
  return (
    <SaveToggleButton
      noun="listing"
      initialSaved={initialSaved}
      onToggle={(shouldSave) => setListingSaved(listingId, shouldSave)}
    />
  )
}

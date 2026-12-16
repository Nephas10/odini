"use client"

import { setVenueSaved } from "@/app/user/saved/action"
import SaveToggleButton from "@/components/saved/SaveToggleButton"

type Props = {
  venueId: string
  initialSaved?: boolean
}

export default function SaveVenueButton({
  venueId,
  initialSaved = false,
}: Props) {
  return (
    <SaveToggleButton
      noun="venue"
      initialSaved={initialSaved}
      onToggle={(shouldSave) => setVenueSaved(venueId, shouldSave)}
    />
  )
}

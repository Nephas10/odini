"use client"

import { setHostSaved } from "@/app/user/saved/action"
import SaveToggleButton from "@/components/saved/SaveToggleButton"

type Props = {
  hostId: string
  initialSaved?: boolean
}

export default function SaveHostButton({
  hostId,
  initialSaved = false,
}: Props) {
  return (
    <SaveToggleButton
      noun="host"
      initialSaved={initialSaved}
      onToggle={(shouldSave) => setHostSaved(hostId, shouldSave)}
    />
  )
}

"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import type { InvitationProject, Recipient } from "../domain/types"
import { MAX_RECIPIENTS } from "../config/limits"

const INITIAL_RECIPIENT_ID = "initial-recipient"

type UseRecipientsOptions = {
  project: InvitationProject
  updateProject: (updater: (current: InvitationProject) => InvitationProject) => void
}

export function useRecipients({ project, updateProject }: UseRecipientsOptions) {
  const [selectedRecipientId, setSelectedRecipientId] = useState(INITIAL_RECIPIENT_ID)
  const initialUuidAssigned = useRef(false)
  const recipients = project.recipients

  useEffect(() => {
    if (initialUuidAssigned.current) return
    const initialRecipient = recipients.find((recipient) => recipient.id === INITIAL_RECIPIENT_ID)
    if (!initialRecipient) return

    initialUuidAssigned.current = true
    const id = crypto.randomUUID()
    updateProject((current) => ({
      ...current,
      recipients: current.recipients.map((recipient) =>
        recipient.id === INITIAL_RECIPIENT_ID ? { ...recipient, id } : recipient
      ),
    }))
  }, [recipients, updateProject])

  const selectedRecipient = recipients.find((recipient) => recipient.id === selectedRecipientId)
    ?? recipients[0]

  const addRecipient = useCallback(() => {
    if (recipients.length >= MAX_RECIPIENTS) return
    const recipient: Recipient = { id: crypto.randomUUID(), name: "" }
    updateProject((current) => current.recipients.length >= MAX_RECIPIENTS
      ? current
      : { ...current, recipients: [...current.recipients, recipient] }
    )
    setSelectedRecipientId(recipient.id)
  }, [recipients.length, updateProject])

  const updateRecipient = useCallback((id: string, name: string) => {
    updateProject((current) => ({
      ...current,
      recipients: current.recipients.map((recipient) =>
        recipient.id === id ? { ...recipient, name } : recipient
      ),
    }))
  }, [updateProject])

  const removeRecipient = useCallback((id: string) => {
    updateProject((current) => current.recipients.length <= 1
      ? current
      : { ...current, recipients: current.recipients.filter((recipient) => recipient.id !== id) }
    )
  }, [updateProject])

  return {
    recipients,
    selectedRecipient,
    selectedRecipientId: selectedRecipient?.id ?? "",
    selectRecipient: setSelectedRecipientId,
    addRecipient,
    updateRecipient,
    removeRecipient,
  }
}

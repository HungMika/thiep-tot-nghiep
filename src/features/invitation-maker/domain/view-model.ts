import { formatEventDate } from "./format"
import type { EventDetails, InvitationViewModel, Recipient } from "./types"
import { TEMPLATE_PLACEHOLDERS } from "../templates/copy"

export class PlaceholderExportError extends Error {
  constructor() {
    super("INVITATION_CONTENT_HAS_PLACEHOLDERS")
    this.name = "PlaceholderExportError"
  }
}

export function toViewModel(event: EventDetails, recipient: Recipient): InvitationViewModel {
  const graduateName = event.graduateName.trim().normalize("NFC")
  const recipientName = recipient.name.trim().normalize("NFC")
  const formattedDate = formatEventDate(event.eventDate)

  return {
    graduateName: graduateName || TEMPLATE_PLACEHOLDERS.graduateName,
    schoolName: event.schoolName.trim().normalize("NFC"),
    venue: event.venue.trim().normalize("NFC"),
    contact: event.contact.trim().normalize("NFC"),
    eventDate: formattedDate || TEMPLATE_PLACEHOLDERS.eventDate,
    recipientName: recipientName || TEMPLATE_PLACEHOLDERS.recipientName,
    placeholders: {
      graduateName: !graduateName,
      recipientName: !recipientName,
      eventDate: !formattedDate,
    },
  }
}

export function assertExportableViewModel(content: InvitationViewModel): void {
  if (Object.values(content.placeholders).some(Boolean)) {
    throw new PlaceholderExportError()
  }
}

import { describe, expect, it } from "vitest"
import { assertExportableViewModel, PlaceholderExportError, toViewModel } from "./view-model"
import type { EventDetails, Recipient } from "./types"

const completeEvent: EventDetails = {
  graduateName: "  Nguyễn Minh Anh  ",
  schoolName: "  Đại học  ",
  venue: "  Hội trường A  ",
  contact: "  0901 234 567  ",
  eventDate: "2026-06-01",
}

const recipient: Recipient = { id: "guest-1", name: "  Trần Minh  " }

describe("toViewModel", () => {
  it("trims values, hides empty optionals, and marks all placeholder flags", () => {
    const content = toViewModel({ ...completeEvent, schoolName: "", venue: "", contact: "" }, recipient)
    expect(content).toEqual({
      graduateName: "Nguyễn Minh Anh",
      schoolName: "",
      venue: "",
      contact: "",
      eventDate: "01/06/2026",
      recipientName: "Trần Minh",
      placeholders: { graduateName: false, recipientName: false, eventDate: false },
    })
  })

  it("uses the shared Vietnamese placeholders and flags each missing value", () => {
    const content = toViewModel({ ...completeEvent, graduateName: " ", eventDate: "" }, { ...recipient, name: " " })
    expect(content.graduateName).toBe("Tên người tốt nghiệp")
    expect(content.recipientName).toBe("Tên người nhận")
    expect(content.eventDate).toBe("DD/MM/YYYY")
    expect(content.placeholders).toEqual({ graduateName: true, recipientName: true, eventDate: true })
  })

  it("rejects placeholder content in the export guard", () => {
    const missing = toViewModel({ ...completeEvent, eventDate: "" }, recipient)
    expect(() => assertExportableViewModel(missing)).toThrow(PlaceholderExportError)

    const complete = toViewModel(completeEvent, recipient)
    expect(() => assertExportableViewModel(complete)).not.toThrow()
  })

  it("normalizes decomposed Vietnamese text to the same view model as NFC input", () => {
    const nfd = toViewModel(
      { ...completeEvent, graduateName: "Nguye\u0302\u0303n Mi\u0300nh Anh" },
      { ...recipient, name: "Tra\u0302\u0300n Minh" }
    )
    const nfc = toViewModel(
      { ...completeEvent, graduateName: "Nguyễn Mình Anh" },
      { ...recipient, name: "Trần Minh" }
    )

    expect(nfd).toEqual(nfc)
  })
})

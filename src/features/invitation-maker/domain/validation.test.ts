import { describe, expect, it } from "vitest"
import type { InvitationProject } from "./types"
import { hasFormErrors, validateProject } from "./validation"

function createProject(): InvitationProject {
  return {
    templateId: "warm-graduation",
    templateOptions: { "warm-graduation": { seamSoftness: 30, photoShade: 35 } },
    event: {
      graduateName: "Nguyễn Minh Anh",
      schoolName: "",
      venue: "",
      contact: "",
      eventDate: "2026-06-01",
    },
    backgroundSettings: { positionX: 50, positionY: 45, zoom: 1, blur: 0 },
    cardStyle: {
      presetId: "warm-cream",
      titleFontId: "playfair-display",
      bodyFontId: "be-vietnam-pro",
      colors: {
        background: "#FFF8F2",
        accent: "#C99462",
        titleText: "#FFFFFF",
        bodyText: "#3D2B1F",
        photoOverlay: "#241A14",
      },
    },
    recipients: [{ id: "recipient-1", name: "Trần Minh" }],
  }
}

describe("validateProject", () => {
  it("accepts a complete valid project and represents empty optional fields as strings", () => {
    expect(validateProject(createProject())).toEqual({ recipients: {} })
  })

  it("puts recipient-list errors in recipientList and individual errors under recipient ids", () => {
    const project = createProject()
    project.recipients = [{ id: "recipient-a", name: " " }]
    project.event.graduateName = ""
    project.event.eventDate = "0026-06-01"

    const errors = validateProject(project)
    expect(errors.recipientList).toBeUndefined()
    expect(errors.recipients["recipient-a"]).toBeTruthy()
    expect(errors.graduateName).toBeTruthy()
    expect(errors.eventDate).toContain("2000")
    expect(errors.eventDate).toContain("2100")
  })

  it("requires enough contact digits and enforces all field limits", () => {
    const project = createProject()
    project.event.contact = "+..."
    expect(validateProject(project).contact).toContain("7 chữ số")

    project.event.contact = "1".repeat(41)
    project.event.graduateName = "a".repeat(101)
    project.event.schoolName = "a".repeat(121)
    project.event.venue = "a".repeat(161)
    project.recipients[0].name = "a".repeat(121)
    const errors = validateProject(project)
    expect(errors.contact).toContain("40")
    expect(errors.graduateName).toContain("100")
    expect(errors.schoolName).toContain("120")
    expect(errors.venue).toContain("160")
    expect(errors.recipients["recipient-1"]).toContain("120")
  })

  it("derives form validity from every error in the errors object", () => {
    expect(hasFormErrors({ recipients: {}, recipientList: "Vui lòng thêm người nhận." })).toBe(true)
    expect(hasFormErrors({ recipients: {} })).toBe(false)
  })

  it("counts length limits against the normalized NFC form", () => {
    const project = createProject()
    project.event.graduateName = "e\u0302".repeat(100)
    expect(validateProject(project).graduateName).toBeUndefined()

    project.event.graduateName = "e\u0302".repeat(101)
    expect(validateProject(project).graduateName).toContain("100")
  })
})

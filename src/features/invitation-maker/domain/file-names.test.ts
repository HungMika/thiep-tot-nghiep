import { describe, expect, it } from "vitest"
import { createInvitationArchiveFileName, createInvitationFileName } from "./file-names"

describe("invitation file names", () => {
  it("creates collision-safe recipient filenames with the requested extension", () => {
    expect(createInvitationFileName("Đặng Thùy Dương", 0, "png")).toBe("01-dang-thuy-duong.png")
    expect(createInvitationFileName("Trần Minh", 1, "pdf")).toBe("02-tran-minh.pdf")
  })

  it("includes a graduate-name slug in the ZIP filename", () => {
    expect(createInvitationArchiveFileName("Nguyễn Minh Anh")).toBe("thiep-moi-tot-nghiep-nguyen-minh-anh.zip")
    expect(createInvitationArchiveFileName(" ")).toBe("thiep-moi-tot-nghiep-nguoi-tot-nghiep.zip")
  })
})

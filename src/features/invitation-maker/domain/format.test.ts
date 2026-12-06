import { describe, expect, it } from "vitest"
import { formatEventDate, isValidEventDate, parseIsoDate } from "./format"

describe("parseIsoDate", () => {
  it("accepts valid dates within the supported year range", () => {
    expect(parseIsoDate("2000-02-29")).toEqual({ year: 2000, month: 2, day: 29 })
    expect(isValidEventDate("2100-12-31")).toBe(true)
  })

  it("rejects malformed dates, impossible calendar dates, and out-of-range years", () => {
    for (const value of ["26-06-01", "0026-06-01", "1900-01-01", "2101-01-01", "2025-02-29", "2025-13-01"]) {
      expect(parseIsoDate(value)).toBeNull()
      expect(isValidEventDate(value)).toBe(false)
    }
  })

  it("formats valid dates as DD/MM/YYYY and returns an empty string for invalid dates", () => {
    expect(formatEventDate("2026-06-01")).toBe("01/06/2026")
    expect(formatEventDate("0026-06-01")).toBe("")
  })
})

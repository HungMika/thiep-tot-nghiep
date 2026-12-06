import { isValidEventDate, MAX_EVENT_YEAR, MIN_EVENT_YEAR } from "./format"
import type { FormErrors, InvitationProject } from "./types"
import { FIELD_LIMITS, MAX_RECIPIENTS, MIN_CONTACT_DIGITS } from "../config/limits"

export function validateProject(project: InvitationProject): FormErrors {
  const errors: FormErrors = { recipients: {} }

  if (!project.event.graduateName.trim()) {
    errors.graduateName = "Vui lòng nhập tên người tốt nghiệp."
  } else if (project.event.graduateName.length > FIELD_LIMITS.graduateName) {
    errors.graduateName = `Tên người tốt nghiệp không được vượt quá ${FIELD_LIMITS.graduateName} ký tự.`
  }

  if (!isValidEventDate(project.event.eventDate)) {
    errors.eventDate = `Vui lòng chọn ngày hợp lệ trong khoảng năm ${MIN_EVENT_YEAR} đến ${MAX_EVENT_YEAR}.`
  }

  if (project.event.schoolName.length > FIELD_LIMITS.schoolName) {
    errors.schoolName = `Tên trường không được vượt quá ${FIELD_LIMITS.schoolName} ký tự.`
  }

  if (project.event.venue.length > FIELD_LIMITS.venue) {
    errors.venue = `Địa điểm không được vượt quá ${FIELD_LIMITS.venue} ký tự.`
  }

  const contact = project.event.contact.trim()
  if (contact.length > FIELD_LIMITS.contact) {
    errors.contact = `Thông tin liên hệ không được vượt quá ${FIELD_LIMITS.contact} ký tự.`
  } else if (contact && (!/^[0-9 +().-]+$/.test(contact) || contact.replace(/\D/g, "").length < MIN_CONTACT_DIGITS)) {
    errors.contact = `Liên hệ cần có ít nhất ${MIN_CONTACT_DIGITS} chữ số và chỉ dùng số, khoảng trắng hoặc các ký tự + - ( ) .`
  }

  if (project.recipients.length === 0) {
    errors.recipientList = "Vui lòng thêm ít nhất một người nhận."
  }
  if (project.recipients.length > MAX_RECIPIENTS) {
    errors.recipientList = `Mỗi lần tạo tối đa ${MAX_RECIPIENTS} thiệp.`
  }

  for (const recipient of project.recipients) {
    if (!recipient.name.trim()) {
      errors.recipients[recipient.id] = "Vui lòng nhập tên người nhận."
    } else if (recipient.name.length > FIELD_LIMITS.recipientName) {
      errors.recipients[recipient.id] = `Tên người nhận không được vượt quá ${FIELD_LIMITS.recipientName} ký tự.`
    }
  }

  return errors
}

export function hasFormErrors(errors: FormErrors): boolean {
  return Object.values(errors).some((error) => {
    if (typeof error === "string") return error.length > 0
    return error ? Object.values(error).some(Boolean) : false
  })
}

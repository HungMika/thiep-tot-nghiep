import { isValidEventDate } from "./format"
import type { FormErrors, InvitationProject } from "./types"

export const MAX_RECIPIENTS = 10

export function validateProject(project: InvitationProject): FormErrors {
  const errors: FormErrors = { recipients: {} }

  if (!project.event.graduateName.trim()) {
    errors.graduateName = "Vui lòng nhập tên người tốt nghiệp."
  }

  if (!isValidEventDate(project.event.eventDate)) {
    errors.eventDate = "Vui lòng chọn ngày tổ chức hợp lệ."
  }

  const contact = project.event.contact?.trim()
  if (contact && !/^[0-9 +().-]+$/.test(contact)) {
    errors.contact = "Liên hệ chỉ được chứa chữ số, khoảng trắng và các ký tự + - ( ) ."
  }

  if (project.recipients.length === 0) {
    errors.recipients.list = "Vui lòng thêm ít nhất một người nhận."
  }
  if (project.recipients.length > MAX_RECIPIENTS) {
    errors.recipients.list = `Mỗi lần tạo tối đa ${MAX_RECIPIENTS} thiệp.`
  }

  for (const recipient of project.recipients) {
    if (!recipient.name.trim()) {
      errors.recipients[recipient.id] = "Vui lòng nhập tên người nhận."
    }
  }

  return errors
}

export function hasFormErrors(errors: FormErrors): boolean {
  return Boolean(
    errors.graduateName ||
      errors.eventDate ||
      errors.contact ||
      Object.keys(errors.recipients).length > 0
  )
}

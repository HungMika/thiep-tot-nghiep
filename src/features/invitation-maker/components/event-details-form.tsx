import type { ReactNode } from "react"
import { GraduationCap, MapPin, Phone } from "lucide-react"
import { Input } from "@/components/ui/input"
import type { EventDetails, FormErrors } from "../domain/types"

type EventDetailsFormProps = {
  event: EventDetails
  errors: FormErrors | null
  disabled: boolean
  onChange: (field: keyof EventDetails, value: string | undefined) => void
}

export function EventDetailsForm({ event, errors, disabled, onChange }: EventDetailsFormProps) {
  return (
    <section className="maker-panel">
      <div className="maker-section-heading">
        <span className="maker-section-icon"><GraduationCap size={18} /></span>
        <div>
          <p className="maker-eyebrow">BƯỚC 1 · THÔNG TIN</p>
          <h2>Thông tin buổi lễ</h2>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field htmlFor="graduate-name" label="Tên người tốt nghiệp" required error={errors?.graduateName}>
          <Input
            id="graduate-name"
            value={event.graduateName}
            onChange={(e) => onChange("graduateName", e.target.value)}
            placeholder="Ví dụ: Nguyễn Minh Anh"
            autoComplete="name"
            maxLength={100}
            disabled={disabled}
            aria-invalid={Boolean(errors?.graduateName)}
            className="maker-input"
          />
        </Field>

        <Field htmlFor="event-date" label="Ngày tổ chức" required error={errors?.eventDate}>
          <Input
            id="event-date"
            type="date"
            value={event.eventDate}
            onChange={(e) => onChange("eventDate", e.target.value)}
            disabled={disabled}
            aria-invalid={Boolean(errors?.eventDate)}
            className="maker-input"
          />
          <p className="maker-help">Ngày sẽ hiển thị theo định dạng DD/MM/YYYY.</p>
        </Field>

        <Field htmlFor="school-name" label="Trường / đơn vị" optional>
          <Input
            id="school-name"
            value={event.schoolName ?? ""}
            onChange={(e) => onChange("schoolName", e.target.value || undefined)}
            placeholder="Ví dụ: Đại học Quốc gia TP. Hồ Chí Minh"
            maxLength={120}
            disabled={disabled}
            className="maker-input"
          />
        </Field>

        <Field htmlFor="event-venue" label="Địa chỉ trường / địa điểm" optional>
          <div className="relative">
            <Input
              id="event-venue"
              value={event.venue ?? ""}
              onChange={(e) => onChange("venue", e.target.value || undefined)}
              placeholder="Ví dụ: 280 An Dương Vương, Phường 4, Quận 5, TP.HCM"
              maxLength={160}
              disabled={disabled}
              className="maker-input pr-10"
            />
            <MapPin size={17} aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#9B795F]" />
          </div>
        </Field>

        <Field htmlFor="event-contact" label="Liên hệ" optional error={errors?.contact}>
          <div className="relative">
            <Input
              id="event-contact"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={event.contact ?? ""}
              onChange={(e) => onChange("contact", e.target.value || undefined)}
              placeholder="Ví dụ: 0901 234 567"
              maxLength={40}
              disabled={disabled}
              aria-invalid={Boolean(errors?.contact)}
              className="maker-input pr-10"
            />
            <Phone size={17} aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#9B795F]" />
          </div>
        </Field>

      </div>
    </section>
  )
}

type FieldProps = {
  htmlFor: string
  label: string
  children: ReactNode
  required?: boolean
  optional?: boolean
  error?: string
  className?: string
}

function Field({ htmlFor, label, children, required, optional, error, className }: FieldProps) {
  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${className ?? ""}`}>
      <label htmlFor={htmlFor} className="maker-label">
        {label}
        {required && <span className="ml-1 text-[#B6533F]" aria-hidden="true">*</span>}
        {optional && <span className="ml-1.5 text-xs font-normal text-[#9B795F]">(không bắt buộc)</span>}
      </label>
      {children}
      {error && <p className="maker-error" role="alert">{error}</p>}
    </div>
  )
}

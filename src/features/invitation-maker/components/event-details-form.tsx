import { GraduationCap, MapPin, Phone } from "lucide-react"
import { Input } from "@/components/ui/input"
import { FIELD_LIMITS } from "../config/limits"
import { MAX_EVENT_YEAR, MIN_EVENT_YEAR } from "../domain/format"
import type { EventDetails, FormErrors } from "../domain/types"
import { Field } from "./form-fields"

type EventDetailsFormProps = {
  event: EventDetails
  errors: FormErrors | null
  disabled: boolean
  stepNumber: number
  onChange: <K extends keyof EventDetails>(field: K, value: EventDetails[K]) => void
}

export function EventDetailsForm({ event, errors, disabled, stepNumber, onChange }: EventDetailsFormProps) {
  return (
    <section className="maker-panel">
      <div className="maker-section-heading">
        <span className="maker-section-icon"><GraduationCap size={18} /></span>
        <div>
          <p className="maker-eyebrow">BƯỚC {stepNumber} · THÔNG TIN</p>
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
            maxLength={FIELD_LIMITS.graduateName}
            disabled={disabled}
            aria-invalid={Boolean(errors?.graduateName)}
            aria-describedby={errors?.graduateName ? "graduate-name-error" : undefined}
            className="maker-input"
          />
        </Field>

        <Field htmlFor="event-date" label="Ngày tổ chức" required error={errors?.eventDate}>
          <Input
            id="event-date"
            type="date"
            min={`${MIN_EVENT_YEAR}-01-01`}
            max={`${MAX_EVENT_YEAR}-12-31`}
            value={event.eventDate}
            onChange={(e) => onChange("eventDate", e.target.value)}
            disabled={disabled}
            aria-invalid={Boolean(errors?.eventDate)}
            aria-describedby={errors?.eventDate ? "event-date-error" : undefined}
            className="maker-input"
          />
          <p className="maker-help">Ngày sẽ hiển thị theo định dạng DD/MM/YYYY.</p>
        </Field>

        <Field htmlFor="school-name" label="Trường / đơn vị" optional error={errors?.schoolName}>
          <Input
            id="school-name"
            value={event.schoolName}
            onChange={(e) => onChange("schoolName", e.target.value)}
            placeholder="Ví dụ: Đại học Quốc gia TP. Hồ Chí Minh"
            maxLength={FIELD_LIMITS.schoolName}
            disabled={disabled}
            aria-invalid={Boolean(errors?.schoolName)}
            aria-describedby={errors?.schoolName ? "school-name-error" : undefined}
            className="maker-input"
          />
        </Field>

        <Field htmlFor="event-venue" label="Địa chỉ trường / địa điểm" optional error={errors?.venue}>
          <div className="relative">
            <Input
              id="event-venue"
              value={event.venue}
              onChange={(e) => onChange("venue", e.target.value)}
              placeholder="Ví dụ: 280 An Dương Vương, Phường 4, Quận 5, TP.HCM"
              maxLength={FIELD_LIMITS.venue}
              disabled={disabled}
              aria-invalid={Boolean(errors?.venue)}
              aria-describedby={errors?.venue ? "event-venue-error" : undefined}
              className="maker-input pr-10"
            />
            <MapPin size={17} aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--maker-text-accent-soft)]" />
          </div>
        </Field>

        <Field htmlFor="event-contact" label="Liên hệ" optional error={errors?.contact}>
          <div className="relative">
            <Input
              id="event-contact"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={event.contact}
              onChange={(e) => onChange("contact", e.target.value)}
              placeholder="Ví dụ: 0901 234 567"
              maxLength={FIELD_LIMITS.contact}
              disabled={disabled}
              aria-invalid={Boolean(errors?.contact)}
              aria-describedby={errors?.contact ? "event-contact-error" : undefined}
              className="maker-input pr-10"
            />
            <Phone size={17} aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--maker-text-accent-soft)]" />
          </div>
        </Field>

      </div>
    </section>
  )
}

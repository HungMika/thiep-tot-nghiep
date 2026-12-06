import type { ReactNode } from "react"

type FieldProps = {
  htmlFor: string
  label: string
  children: ReactNode
  required?: boolean
  optional?: boolean
  error?: string
  className?: string
}

export function Field({ htmlFor, label, children, required, optional, error, className }: FieldProps) {
  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${className ?? ""}`}>
      <label htmlFor={htmlFor} className="maker-label">
        {label}
        {required && <span className="ml-1 text-[var(--maker-text-error)]" aria-hidden="true">*</span>}
        {optional && <span className="ml-1.5 text-xs font-normal text-[var(--maker-text-accent-soft)]">(không bắt buộc)</span>}
      </label>
      {children}
      {error && <p id={`${htmlFor}-error`} className="maker-error" role="alert">{error}</p>}
    </div>
  )
}

type RangeFieldProps = {
  label: string
  value: number
  min: number
  max: number
  step?: number
  suffix?: string
  layout?: "row" | "stacked"
  disabled: boolean
  onChange: (value: number) => void
}

export function RangeField({ label, value, min, max, step = 1, suffix = "", layout = "row", disabled, onChange }: RangeFieldProps) {
  if (layout === "stacked") {
    return (
      <label className="grid grid-cols-[minmax(0,1fr)_52px] items-center gap-3 text-xs text-[var(--maker-text-muted-deep)]">
        <span>
          <span className="mb-1 block font-semibold">{label}</span>
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            disabled={disabled}
            onChange={(event) => onChange(Number(event.target.value))}
            className="h-2 w-full cursor-pointer accent-[var(--maker-accent)] disabled:cursor-not-allowed"
            aria-label={label}
            aria-valuetext={`${value}${suffix}`}
          />
        </span>
        <span className="text-right font-medium tabular-nums">{value}{suffix}</span>
      </label>
    )
  }

  return (
    <label className="grid grid-cols-[100px_minmax(0,1fr)_44px] items-center gap-3 text-xs text-[var(--maker-text-muted-deep)]">
      <span>{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-2 w-full cursor-pointer accent-[var(--maker-accent)] disabled:cursor-not-allowed"
        aria-label={label}
        aria-valuetext={`${value}${suffix}`}
      />
      <span className="text-right font-medium tabular-nums">{value}{suffix}</span>
    </label>
  )
}

"use client"

import { SlidersHorizontal } from "lucide-react"
import type { TemplateDefinition, TemplateOptions } from "../domain/types"
import { Field, RangeField } from "./form-fields"

type TemplateOptionsPanelProps = {
  template: TemplateDefinition
  values: TemplateOptions
  disabled: boolean
  onChange: (key: string, value: number | string) => void
}

export function TemplateOptionsPanel({ template, values, disabled, onChange }: TemplateOptionsPanelProps) {
  if (template.options.length === 0) return null

  return (
    <section className="maker-panel">
      <div className="maker-section-heading">
        <span className="maker-section-icon"><SlidersHorizontal size={18} /></span>
        <div>
          <p className="maker-eyebrow">TÙY CHỈNH BỐ CỤC</p>
          <h2>{template.name}</h2>
        </div>
      </div>

      <div className="space-y-4">
        {template.options.map((option) => {
          const value = values[option.key] ?? option.default
          if (option.type === "range") {
            return (
              <RangeField
                key={option.key}
                label={option.label}
                value={typeof value === "number" ? value : option.default}
                min={option.min}
                max={option.max}
                step={option.step}
                suffix={option.unit}
                layout="stacked"
                disabled={disabled}
                onChange={(nextValue) => onChange(option.key, nextValue)}
              />
            )
          }

          return (
            <Field key={option.key} htmlFor={`template-option-${option.key}`} label={option.label}>
              <select
                id={`template-option-${option.key}`}
                className="maker-input"
                value={typeof value === "string" ? value : option.default}
                disabled={disabled}
                onChange={(event) => onChange(option.key, event.target.value)}
              >
                {option.options.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
            </Field>
          )
        })}
      </div>
    </section>
  )
}

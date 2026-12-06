"use client"

import { Check, LayoutTemplate } from "lucide-react"
import { DEFAULT_BACKGROUND_SETTINGS } from "../config/background-settings"
import { createDefaultCardStyle } from "../config/card-style"
import type { TemplateDefinition, TemplateId, TemplateOptions } from "../domain/types"
import { toViewModel } from "../domain/view-model"
import { INVITATION_TEMPLATES, createTemplateOptionDefaults } from "../templates/definitions"
import { TEMPLATE_RENDERERS } from "../templates/renderers"
import { InvitationTemplate } from "./invitation-template"

type TemplatePickerProps = {
  templateId: TemplateId
  optionsByTemplate: Partial<Record<TemplateId, TemplateOptions>>
  stepNumber: number
  disabled: boolean
  onSelect: (template: TemplateDefinition) => void
}

const SAMPLE_CONTENT = toViewModel(
  {
    graduateName: "Nguyễn Minh Anh",
    schoolName: "Đại học Quốc gia",
    venue: "Hội trường A",
    contact: "",
    eventDate: "2026-06-15",
  },
  { id: "template-sample", name: "Nguyễn Hà My" }
)
const SAMPLE_THEME = createDefaultCardStyle()

export function TemplatePicker({ templateId, optionsByTemplate, stepNumber, disabled, onSelect }: TemplatePickerProps) {
  const availableTemplates = INVITATION_TEMPLATES.filter((template) => TEMPLATE_RENDERERS[template.id])

  return (
    <section className="maker-panel">
      <div className="maker-section-heading">
        <span className="maker-section-icon"><LayoutTemplate size={18} /></span>
        <div>
          <p className="maker-eyebrow">BƯỚC {stepNumber} · BỐ CỤC THIỆP</p>
          <h2>Chọn mẫu thiệp</h2>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {availableTemplates.map((template) => {
          const selected = template.id === templateId
          const options = optionsByTemplate[template.id] ?? createTemplateOptionDefaults(template)
          const previewWidth = template.size.width > template.size.height ? 180 : 110

          return (
            <button
              key={template.id}
              type="button"
              className={`min-w-0 rounded-2xl border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--maker-accent-deep) ${selected ? "border-(--maker-accent-selected) bg-(--maker-surface-selected)" : "border-(--maker-border) bg-(--maker-white) hover:bg-(--maker-surface-soft)"}`}
              aria-pressed={selected}
              disabled={disabled}
              onClick={() => onSelect(template)}
            >
              <div className="mb-3 flex min-h-44 items-center justify-center overflow-hidden rounded-xl bg-(--maker-surface-cream) p-2">
                <div className="w-full maker-preview-shadow template-thumb" style={{ maxWidth: previewWidth }}>
                  <InvitationTemplate
                    content={SAMPLE_CONTENT}
                    template={template}
                    templateOptions={options}
                    backgroundSettings={DEFAULT_BACKGROUND_SETTINGS}
                    cardStyle={SAMPLE_THEME}
                  />
                </div>
              </div>
              <span className="flex items-center gap-2 text-sm font-semibold text-(--maker-ink)">
                {selected && <Check size={15} className="shrink-0 text-(--maker-success)" />}
                {template.name}
              </span>
              <span className="mt-1 block text-xs leading-5 text-(--maker-text-muted)">{template.description}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

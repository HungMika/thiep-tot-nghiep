"use client"

import { forwardRef } from "react"
import type { BackgroundSettings, CardStyle, InvitationViewModel, TemplateDefinition, TemplateOptions } from "../domain/types"
import { TEMPLATE_RENDERERS } from "../templates/renderers"

type InvitationTemplateProps = {
  content: InvitationViewModel
  template: TemplateDefinition
  templateOptions: TemplateOptions
  backgroundUrl?: string
  backgroundSettings: BackgroundSettings
  cardStyle: CardStyle
  exportMode?: boolean
}

export const InvitationTemplate = forwardRef<HTMLDivElement, InvitationTemplateProps>(
  function InvitationTemplate({
    content,
    template,
    templateOptions,
    backgroundUrl,
    backgroundSettings,
    cardStyle,
    exportMode = false,
  }, ref) {
    const Renderer = TEMPLATE_RENDERERS[template.id]
    if (!Renderer) throw new Error(`Mẫu thiệp “${template.id}” chưa có bộ hiển thị.`)

    return (
      <Renderer
        rootRef={ref}
        content={content}
        theme={cardStyle}
        photo={backgroundUrl ? { url: backgroundUrl, settings: backgroundSettings } : undefined}
        options={templateOptions}
        size={template.size}
        exportMode={exportMode}
      />
    )
  }
)

InvitationTemplate.displayName = "InvitationTemplate"

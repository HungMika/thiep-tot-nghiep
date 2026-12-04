import type { TemplateDefinition } from "../domain/types"

export const GRADUATION_TEMPLATE: TemplateDefinition = {
  id: "warm-graduation",
  name: "Dấu mốc thanh xuân",
  description: "Thiết kế trang nhã với ảnh nền riêng và tên khách mời nổi bật.",
  width: 420,
  height: 630,
  pixelRatio: 3,
}

export const INVITATION_TEMPLATES: readonly TemplateDefinition[] = [GRADUATION_TEMPLATE]

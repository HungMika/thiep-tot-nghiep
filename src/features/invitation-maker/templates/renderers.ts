import type { ComponentType } from "react"
import type { TemplateId, TemplateRendererProps } from "../domain/types"
import { DiagonalSplitRenderer } from "./diagonal-split-renderer"
import { ArchFrameRenderer } from "./arch-frame-renderer"
import { FloatingCardRenderer } from "./floating-card-renderer"
import { CurveSplitRenderer } from "./curve-split-renderer"
import { LandscapeSplitRenderer } from "./landscape-split-renderer"
import { WarmGraduationRenderer } from "./warm-graduation-renderer"

export const TEMPLATE_RENDERERS: Partial<Record<TemplateId, ComponentType<TemplateRendererProps>>> = {
  "warm-graduation": WarmGraduationRenderer,
  "diagonal-split": DiagonalSplitRenderer,
  "landscape-split": LandscapeSplitRenderer,
  "arch-frame": ArchFrameRenderer,
  "floating-card": FloatingCardRenderer,
  "curve-split": CurveSplitRenderer,
}

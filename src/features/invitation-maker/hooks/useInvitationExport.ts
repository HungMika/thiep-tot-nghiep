"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { assertExportableViewModel, PlaceholderExportError, toViewModel } from "../domain/view-model"
import { hasFormErrors, validateProject } from "../domain/validation"
import type {
  BackgroundSettings,
  CardStyle,
  FormErrors,
  GeneratedInvitation,
  GenerationFailure,
  InvitationProject,
  InvitationViewModel,
  TemplateDefinition,
  TemplateOptions,
} from "../domain/types"
import { createTemplateOptionDefaults } from "../templates/definitions"
import { createInvitationFileName } from "../domain/file-names"
import {
  blobToDataUrl,
  createFontEmbedCss,
  InvitationRenderError,
  isAbortError,
  renderInvitationPng,
  throwIfAborted,
  waitForTemplateFit,
} from "../lib/render-invitation"

type ExportTarget = {
  key: string
  content: InvitationViewModel
  template: TemplateDefinition
  templateOptions: TemplateOptions
  backgroundUrl?: string
  backgroundSettings: BackgroundSettings
  cardStyle: CardStyle
}

type Progress = {
  completed: number
  total: number
  name: string
}

export function useInvitationExport() {
  const [generated, setGenerated] = useState<GeneratedInvitation[]>([])
  const [failures, setFailures] = useState<GenerationFailure[]>([])
  const [progress, setProgress] = useState<Progress | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [validation, setValidation] = useState<FormErrors | null>(null)
  const [exportTarget, setExportTarget] = useState<ExportTarget | null>(null)
  const exportElementRef = useRef<HTMLElement>(null)
  const activeControllerRef = useRef<AbortController | null>(null)
  const generatingRef = useRef(false)

  useEffect(() => () => activeControllerRef.current?.abort(), [])

  const clearGenerated = useCallback(() => {
    activeControllerRef.current?.abort()
    setExportTarget(null)
    setGenerated([])
    setFailures([])
    setProgress(null)
    setValidation(null)
  }, [])

  const cancelGeneration = useCallback(() => {
    activeControllerRef.current?.abort()
  }, [])

  const generate = useCallback(async (
    project: InvitationProject,
    template: TemplateDefinition,
    backgroundBlob?: Blob
  ) => {
    if (generatingRef.current) return

    const nextValidation = validateProject(project)
    if (hasFormErrors(nextValidation)) {
      setValidation(nextValidation)
      toast.error("Vui lòng kiểm tra lại thông tin trước khi tạo thiệp.")
      return
    }

    setValidation(null)
    setGenerated([])
    setFailures([])
    setProgress(null)
    setIsGenerating(true)
    generatingRef.current = true

    const controller = new AbortController()
    const signal = controller.signal
    activeControllerRef.current = controller
    const successful: GeneratedInvitation[] = []
    const failed: GenerationFailure[] = []
    let backgroundUrl: string | undefined
    let backgroundError: unknown
    let fontEmbedCSS: string | undefined
    const firstRecipient = project.recipients[0]
    if (firstRecipient) {
      setProgress({ completed: 0, total: project.recipients.length, name: firstRecipient.name })
    }

    if (backgroundBlob) {
      try {
        backgroundUrl = await blobToDataUrl(backgroundBlob, signal)
      } catch (cause) {
        backgroundError = cause
      }
    }

    let cancelled = false
    try {
      for (let index = 0; index < project.recipients.length; index += 1) {
        const recipient = project.recipients[index]
        setProgress({ completed: index, total: project.recipients.length, name: recipient.name })

        try {
          throwIfAborted(signal)
          if (backgroundError) throw backgroundError

          const content = toViewModel(project.event, recipient)
          assertExportableViewModel(content)
          setExportTarget({
            key: `${recipient.id}-${index}`,
            content,
            template,
            templateOptions: project.templateOptions[template.id] ?? createTemplateOptionDefaults(template),
            backgroundUrl,
            backgroundSettings: project.backgroundSettings,
            cardStyle: project.cardStyle,
          })

          const element = await waitForExportElement(exportElementRef, signal)
          await waitForTemplateFit(element, signal)
          if (fontEmbedCSS === undefined) {
            fontEmbedCSS = await createFontEmbedCss(element, project.cardStyle, signal)
          }

          const blob = await renderInvitationPng(
            element,
            template.size.pixelRatio,
            fontEmbedCSS,
            project.cardStyle.colors.background,
            signal
          )
          const fileName = createInvitationFileName(recipient.name.trim(), index, "png")
          successful.push({
            recipientId: recipient.id,
            recipientName: recipient.name.trim(),
            fileName,
            baseName: fileName.replace(/\.png$/u, ""),
            blob,
          })
          setGenerated([...successful])
        } catch (cause) {
          if (isAbortError(cause)) {
            cancelled = true
            break
          }
          failed.push({
            recipientId: recipient.id,
            recipientName: recipient.name.trim(),
            message: getVietnameseExportError(cause),
            cause,
          })
          setFailures([...failed])
        } finally {
          setExportTarget(null)
          await waitForNextFrame()
        }

        setProgress({ completed: index + 1, total: project.recipients.length, name: recipient.name })
      }
    } finally {
      setExportTarget(null)
      await waitForNextFrame()
      setProgress(null)
      setIsGenerating(false)
      generatingRef.current = false
      activeControllerRef.current = null
    }

    if (cancelled) {
      toast.message(successful.length > 0
        ? `Đã dừng tạo thiệp. ${successful.length} thiệp đã tạo vẫn có thể tải xuống.`
        : "Đã hủy quá trình tạo thiệp.")
    } else if (successful.length > 0) {
      toast.success(`Đã tạo ${successful.length} tấm thiệp${failed.length ? `; ${failed.length} tấm chưa tạo được` : ""}.`)
    } else {
      toast.error("Chưa tạo được tấm thiệp nào. Vui lòng thử lại.")
    }
  }, [])

  return {
    generated,
    failures,
    progress,
    isGenerating,
    validation,
    setValidation,
    exportTarget,
    exportElementRef,
    clearGenerated,
    cancelGeneration,
    generate,
  }
}

function getVietnameseExportError(cause: unknown): string {
  if (cause instanceof PlaceholderExportError) {
    return "Không thể xuất thiệp khi nội dung còn thông tin giữ chỗ. Vui lòng kiểm tra lại các trường bắt buộc."
  }
  if (isAbortError(cause)) return "Đã hủy tạo thiệp này."
  if (cause instanceof InvitationRenderError) {
    switch (cause.kind) {
      case "background":
        return "Không thể đọc ảnh nền đã chọn. Vui lòng chọn lại ảnh."
      case "font":
        return "Không thể tải phông chữ tiếng Việt cho thiệp. Vui lòng thử lại."
      case "image":
        return "Không thể giải mã ảnh nền để tạo thiệp. Vui lòng chọn lại ảnh."
      case "capture":
        return "Không thể kết xuất ảnh thiệp. Vui lòng thử tạo lại."
    }
  }
  if (cause instanceof Error && /[À-ỹ]/u.test(cause.message)) return cause.message
  return "Không thể tạo ảnh cho người nhận này. Bạn có thể thử tạo lại."
}

async function waitForExportElement(ref: { current: HTMLElement | null }, signal?: AbortSignal): Promise<HTMLElement> {
  for (let frame = 0; frame < 20; frame += 1) {
    await waitForNextFrame(signal)
    if (ref.current) return ref.current
  }
  throw new Error("Không tìm thấy mẫu thiệp cần xuất.")
}

function waitForNextFrame(signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) return Promise.reject(new DOMException("The operation was aborted.", "AbortError"))

  return new Promise((resolve, reject) => {
    let frame = 0
    let timeout = 0
    let settled = false
    const cleanup = () => {
      window.cancelAnimationFrame(frame)
      window.clearTimeout(timeout)
      signal?.removeEventListener("abort", handleAbort)
    }
    const finish = () => {
      if (settled) return
      settled = true
      cleanup()
      resolve()
    }
    const handleAbort = () => {
      if (settled) return
      settled = true
      cleanup()
      reject(new DOMException("The operation was aborted.", "AbortError"))
    }

    frame = window.requestAnimationFrame(finish)
    timeout = window.setTimeout(finish, 100)
    signal?.addEventListener("abort", handleAbort, { once: true })
  })
}

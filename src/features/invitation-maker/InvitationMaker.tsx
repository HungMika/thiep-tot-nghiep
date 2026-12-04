"use client"

import { useEffect, useRef, useState } from "react"
import { Archive, ArrowDownToLine, Check, Download, FileDown, LoaderCircle, ShieldCheck, Sparkles } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { BackgroundControls } from "./components/background-controls"
import { DesignControls } from "./components/design-controls"
import { EventDetailsForm } from "./components/event-details-form"
import { InvitationTemplate } from "./components/invitation-template"
import { RecipientListEditor } from "./components/recipient-list-editor"
import { DEFAULT_CARD_STYLE } from "./config/card-style"
import { formatEventDate } from "./domain/format"
import { createInvitationFileName } from "./domain/file-names"
import { hasFormErrors, MAX_RECIPIENTS, validateProject } from "./domain/validation"
import type {
  BackgroundAsset,
  BackgroundSettings,
  CardStyle,
  EventDetails,
  FormErrors,
  GeneratedInvitation,
  GenerationFailure,
  InvitationProject,
  Recipient,
} from "./domain/types"
import { createInvitationPdf, createInvitationZip, downloadBlob } from "./lib/export-files"
import { processBackground } from "./lib/process-background"
import { renderInvitationPng } from "./lib/render-invitation"
import { checkDownloadRateLimit } from "./lib/rate-limit"
import { GRADUATION_TEMPLATE } from "./templates/definitions"

const INITIAL_BACKGROUND_SETTINGS: BackgroundSettings = {
  positionX: 50,
  positionY: 45,
  zoom: 1,
  blur: 0,
  edgeFade: 30,
}

function createInitialProject(): InvitationProject {
  return {
    id: "draft",
    templateId: GRADUATION_TEMPLATE.id,
    event: {
      graduateName: "",
      eventDate: "",
      contact: "",
    },
    backgroundSettings: INITIAL_BACKGROUND_SETTINGS,
    cardStyle: {
      ...DEFAULT_CARD_STYLE,
      colors: { ...DEFAULT_CARD_STYLE.colors },
      bodyBlend: { ...DEFAULT_CARD_STYLE.bodyBlend },
    },
    recipients: [{ id: "recipient-1", name: "" }],
  }
}

export default function InvitationMaker() {
  const [project, setProject] = useState(createInitialProject)
  const [selectedRecipientId, setSelectedRecipientId] = useState("recipient-1")
  const [backgroundAsset, setBackgroundAsset] = useState<BackgroundAsset | null>(null)
  const [backgroundError, setBackgroundError] = useState<string | null>(null)
  const [isProcessingImage, setIsProcessingImage] = useState(false)
  const [validation, setValidation] = useState<FormErrors | null>(null)
  const [generated, setGenerated] = useState<GeneratedInvitation[]>([])
  const [failures, setFailures] = useState<GenerationFailure[]>([])
  const [progress, setProgress] = useState<{ completed: number; total: number; name: string } | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isCreatingZip, setIsCreatingZip] = useState(false)
  const [zipProgress, setZipProgress] = useState(0)
  const exportRefs = useRef(new Map<string, HTMLDivElement>())
  const downloadObjectUrls = useRef(new Set<string>())
  const nextRecipientId = useRef(2)

  useEffect(() => {
    const objectUrls = downloadObjectUrls.current
    return () => {
      for (const url of objectUrls) URL.revokeObjectURL(url)
    }
  }, [])

  useEffect(() => {
    if (!backgroundAsset) return
    const objectUrl = backgroundAsset.objectUrl
    return () => URL.revokeObjectURL(objectUrl)
  }, [backgroundAsset])

  const selectedRecipient = project.recipients.find((recipient) => recipient.id === selectedRecipientId)
    ?? project.recipients[0]
    ?? { id: "preview-recipient", name: "" }

  function clearGenerated() {
    setGenerated([])
    setFailures([])
    setProgress(null)
  }

  function updateEvent(field: keyof EventDetails, value: string | undefined) {
    clearGenerated()
    setValidation(null)
    setProject((current) => ({
      ...current,
      event: updateEventDetails(current.event, field, value),
    }))
  }

  function updateBackgroundSettings(backgroundSettings: BackgroundSettings) {
    clearGenerated()
    setValidation(null)
    setProject((current) => ({ ...current, backgroundSettings }))
  }

  function updateCardStyle(cardStyle: CardStyle) {
    clearGenerated()
    setProject((current) => ({ ...current, cardStyle }))
  }

  function resetCardStyle() {
    updateCardStyle({
      ...DEFAULT_CARD_STYLE,
      colors: { ...DEFAULT_CARD_STYLE.colors },
      bodyBlend: { ...DEFAULT_CARD_STYLE.bodyBlend },
    })
  }

  function updateRecipient(id: string, name: string) {
    clearGenerated()
    setValidation(null)
    setProject((current) => ({
      ...current,
      recipients: current.recipients.map((recipient) =>
        recipient.id === id ? { ...recipient, name } : recipient
      ),
    }))
  }

  function addRecipient() {
    if (project.recipients.length >= MAX_RECIPIENTS) return
    const recipient: Recipient = {
      id: `recipient-${nextRecipientId.current++}`,
      name: "",
    }
    clearGenerated()
    setValidation(null)
    setProject((current) => ({ ...current, recipients: [...current.recipients, recipient] }))
    setSelectedRecipientId(recipient.id)
  }

  function removeRecipient(id: string) {
    if (project.recipients.length <= 1) return
    const nextRecipients = project.recipients.filter((recipient) => recipient.id !== id)
    clearGenerated()
    setValidation(null)
    setProject((current) => ({ ...current, recipients: current.recipients.filter((recipient) => recipient.id !== id) }))
    if (selectedRecipientId === id) setSelectedRecipientId(nextRecipients[0].id)
  }

  async function selectBackground(file: File) {
    setBackgroundError(null)
    setIsProcessingImage(true)
    try {
      const processed = await processBackground(file)
      const asset: BackgroundAsset = {
        originalFile: file,
        renderBlob: processed.renderBlob,
        objectUrl: URL.createObjectURL(processed.renderBlob),
        width: processed.width,
        height: processed.height,
      }
      clearGenerated()
      setBackgroundAsset(asset)
      setProject((current) => ({ ...current, backgroundSettings: INITIAL_BACKGROUND_SETTINGS }))
    } catch (error) {
      const message = error instanceof Error ? error.message : "Không thể xử lý ảnh đã chọn. Vui lòng thử lại."
      setBackgroundError(message)
      toast.error(message)
    } finally {
      setIsProcessingImage(false)
    }
  }

  function removeBackground() {
    clearGenerated()
    setBackgroundError(null)
    setBackgroundAsset(null)
    setProject((current) => ({ ...current, backgroundSettings: INITIAL_BACKGROUND_SETTINGS }))
  }

  function registerExportRef(id: string, element: HTMLDivElement | null) {
    if (element) exportRefs.current.set(id, element)
    else exportRefs.current.delete(id)
  }

  function keepDownloadUrl(url: string) {
    downloadObjectUrls.current.add(url)
  }

  async function generateInvitations() {
    if (isGenerating || isProcessingImage) return
    const nextValidation = validateProject(project)
    if (hasFormErrors(nextValidation)) {
      setValidation(nextValidation)
      toast.error("Vui lòng kiểm tra lại thông tin trước khi tạo thiệp.")
      return
    }

    setValidation(null)
    setGenerated([])
    setFailures([])
    setIsGenerating(true)
    const successful: GeneratedInvitation[] = []
    const failed: GenerationFailure[] = []

    for (let index = 0; index < project.recipients.length; index += 1) {
      const recipient = project.recipients[index]
      setProgress({ completed: index, total: project.recipients.length, name: recipient.name })

      try {
        const element = exportRefs.current.get(recipient.id)
        if (!element) throw new Error("Không tìm thấy mẫu thiệp cần xuất.")

        const blob = await renderInvitationPng(element, GRADUATION_TEMPLATE.pixelRatio)
        successful.push({
          recipientId: recipient.id,
          recipientName: recipient.name.trim(),
          fileName: createInvitationFileName(recipient.name.trim(), index),
          blob,
        })
        setGenerated([...successful])
      } catch (error) {
        console.error("Invitation export failed", error)
        failed.push({
          recipientId: recipient.id,
          recipientName: recipient.name.trim(),
          message: "Không thể tạo ảnh cho người nhận này. Bạn có thể thử tạo lại.",
        })
        setFailures([...failed])
      }

      setProgress({ completed: index + 1, total: project.recipients.length, name: recipient.name })
    }

    setProgress(null)
    setIsGenerating(false)
    if (successful.length > 0) {
      toast.success(`Đã tạo ${successful.length} tấm thiệp${failed.length ? `; ${failed.length} tấm chưa tạo được` : ""}.`)
    } else {
      toast.error("Chưa tạo được tấm thiệp nào. Vui lòng thử lại.")
    }
  }

  async function downloadZip() {
    if (generated.length === 0 || isCreatingZip) return
    setIsCreatingZip(true)
    setZipProgress(0)
    try {
      const archive = await createInvitationZip(generated, setZipProgress)
      keepDownloadUrl(downloadBlob(archive, "thiep-moi-tot-nghiep.zip"))
      toast.success("Đã tải tệp ZIP chứa các thiệp đã tạo.")
    } catch (error) {
      console.error("Invitation ZIP creation failed", error)
      toast.error("Không thể đóng gói các tấm thiệp. Vui lòng thử tải từng ảnh.")
    } finally {
      setIsCreatingZip(false)
    }
  }

  function downloadOne(invitation: GeneratedInvitation) {
    if (!checkDownloadRateLimit("png")) {
      toast.warning("Vui lòng chờ một chút trước khi tải tiếp.")
      return
    }

    try {
      keepDownloadUrl(downloadBlob(invitation.blob, invitation.fileName))
      toast.success("Đã tải ảnh PNG.")
    } catch (error) {
      console.error("Invitation PNG download failed", error)
      toast.error("Không thể tải ảnh PNG. Vui lòng thử lại.")
    }
  }

  async function downloadPdf(invitation: GeneratedInvitation) {
    if (!checkDownloadRateLimit("pdf")) {
      toast.warning("Vui lòng chờ một chút trước khi tải tiếp.")
      return
    }

    try {
      const pdf = await createInvitationPdf(invitation.blob, GRADUATION_TEMPLATE.width, GRADUATION_TEMPLATE.height)
      const pdfName = invitation.fileName.replace(/\.png$/i, ".pdf")
      keepDownloadUrl(downloadBlob(pdf, pdfName))
      toast.success("Đã tải tệp PDF.")
    } catch (error) {
      console.error("Invitation PDF creation failed", error)
      toast.error("Không thể tạo PDF. Vui lòng thử lại.")
    }
  }

  return (
    <main className="maker-shell">
      <div className="mx-auto w-full max-w-[1440px] px-4 pb-12 pt-6 sm:px-7 sm:pt-9 lg:px-10">
        <header className="mb-7 flex flex-col gap-5 border-b border-[#eadbca] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#eedfcb] bg-white/70 px-3 py-1.5 text-xs font-semibold tracking-wide text-[#805D43]">
              <span className="h-2 w-2 rounded-full bg-[#BD8152]" /> THIỆP MỜI TỐT NGHIỆP
            </div>
            <h1 className="font-playfair text-3xl font-bold leading-tight tracking-tight text-[#493528] sm:text-4xl">
              Một lời mời, một kỷ niệm riêng
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#806A58]">
              Tạo thiệp tốt nghiệp mang dấu ấn của bạn, cá nhân hóa tên từng khách mời và tải ảnh ngay trên thiết bị.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 self-start rounded-xl border border-[#eadbca] bg-white/70 px-3 py-2 text-xs text-[#765E4C] sm:self-auto">
            <ShieldCheck size={16} className="shrink-0 text-[#71805A]" />
            Ảnh được xử lý ngay trong trình duyệt
          </div>
        </header>

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.08fr)_minmax(330px,0.92fr)] lg:gap-7">
          <div className="space-y-4">
            <EventDetailsForm
              event={project.event}
              errors={validation}
              disabled={isGenerating}
              onChange={updateEvent}
            />

            <BackgroundControls
              asset={backgroundAsset}
              settings={project.backgroundSettings}
              error={backgroundError}
              isProcessing={isProcessingImage}
              disabled={isGenerating}
              onFile={selectBackground}
              onRemove={removeBackground}
              onSettingsChange={updateBackgroundSettings}
            />

            <RecipientListEditor
              recipients={project.recipients}
              selectedRecipientId={selectedRecipient.id}
              errors={validation?.recipients ?? {}}
              disabled={isGenerating}
              onAdd={addRecipient}
              onChange={updateRecipient}
              onRemove={removeRecipient}
              onPreview={setSelectedRecipientId}
            />

            <DesignControls
              cardStyle={project.cardStyle}
              disabled={isGenerating}
              onChange={updateCardStyle}
              onReset={resetCardStyle}
            />
          </div>

          <aside className="space-y-4 lg:sticky lg:top-5">
            <section className="maker-panel">
              <div className="maker-section-heading">
                <span className="maker-section-icon"><Sparkles size={18} /></span>
                <div>
                  <p className="maker-eyebrow">BẢN XEM TRƯỚC</p>
                  <h2>Thiệp của bạn</h2>
                </div>
                <span className="ml-auto inline-flex items-center gap-1.5 text-xs text-[#8B705C]">
                  <Check size={14} className="text-[#71805A]" /> Mẫu {GRADUATION_TEMPLATE.name}
                </span>
              </div>

              <div className="mx-auto w-full max-w-[420px] drop-shadow-[0_22px_35px_rgba(73,53,40,0.18)]">
                <InvitationTemplate
                  event={project.event}
                  recipient={selectedRecipient}
                  template={GRADUATION_TEMPLATE}
                  backgroundUrl={backgroundAsset?.objectUrl}
                  backgroundSettings={project.backgroundSettings}
                  cardStyle={project.cardStyle}
                />
              </div>

              <p className="mt-4 text-center text-xs leading-5 text-[#8B705C]">
                Đang xem thiệp dành cho <span className="font-semibold text-[#60462F]">{selectedRecipient.name.trim() || "người nhận"}</span>
                {project.event.eventDate && <> · {formatEventDate(project.event.eventDate)}</>}
              </p>
            </section>

            <section className="maker-panel">
              <div className="maker-section-heading mb-3">
                <span className="maker-section-icon"><Download size={18} /></span>
                <div>
                  <p className="maker-eyebrow">BƯỚC 4 · TẢI THIỆP</p>
                  <h2>Tạo ảnh PNG và PDF</h2>
                </div>
              </div>

              <p className="mb-4 text-sm leading-6 text-[#806A58]">
                Tạo một ảnh cho mỗi người nhận, tối đa {MAX_RECIPIENTS} ảnh trong một lần. Tên trùng nhau vẫn được lưu riêng.
              </p>

              <Button
                type="button"
                className="maker-primary-button h-12 w-full text-sm"
                onClick={generateInvitations}
                disabled={isGenerating || isProcessingImage}
              >
                {isGenerating ? <LoaderCircle size={17} className="animate-spin" /> : <Sparkles size={17} />}
                {isGenerating ? "Đang tạo thiệp…" : `Tạo ${project.recipients.length} tấm thiệp`}
              </Button>

              {progress && (
                <div className="mt-4" aria-live="polite">
                  <div className="mb-2 flex items-center justify-between gap-3 text-xs text-[#765E4C]">
                    <span>Đang tạo thiệp cho {progress.name || "người nhận"}…</span>
                    <span className="shrink-0 tabular-nums">{progress.completed}/{progress.total}</span>
                  </div>
                  <progress className="maker-progress w-full" max={progress.total} value={progress.completed} aria-label="Tiến độ tạo thiệp" />
                </div>
              )}

              {(generated.length > 0 || failures.length > 0) && (
                <div className="mt-5 border-t border-[#F0E4D8] pt-4" aria-live="polite">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-[#493528]">
                      Đã tạo {generated.length}/{project.recipients.length} ảnh
                    </p>
                    {generated.length > 0 && (
                      <Button
                        type="button"
                        className="maker-zip-button"
                        onClick={downloadZip}
                        disabled={isCreatingZip || isGenerating}
                      >
                        {isCreatingZip ? <LoaderCircle size={15} className="animate-spin" /> : <Archive size={15} />}
                        {isCreatingZip ? `Đang nén ${Math.round(zipProgress)}%` : "Tải tất cả (.zip)"}
                      </Button>
                    )}
                  </div>

                  {generated.length > 0 && (
                    <ul className="space-y-2">
                      {generated.map((invitation) => (
                        <li key={invitation.recipientId} className="flex items-center justify-between gap-3 rounded-xl bg-[#FFFCF8] px-3 py-2.5">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[#493528]">{invitation.recipientName}</p>
                            <p className="truncate text-[0.68rem] text-[#927964]">{invitation.fileName}</p>
                          </div>
                          <div className="flex shrink-0 gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              className="maker-download-button"
                              onClick={() => downloadOne(invitation)}
                              disabled={isGenerating}
                            >
                              <ArrowDownToLine size={15} /> PNG
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              className="maker-download-button"
                              onClick={() => downloadPdf(invitation)}
                              disabled={isGenerating}
                            >
                              <FileDown size={15} /> PDF
                            </Button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}

                  {failures.length > 0 && (
                    <ul className="mt-3 space-y-2">
                      {failures.map((failure) => (
                        <li key={failure.recipientId} className="rounded-xl border border-[#EBC8BF] bg-[#FFF7F4] px-3 py-2.5 text-xs text-[#90453A]">
                          <span className="font-semibold">{failure.recipientName || "Người nhận"}:</span> {failure.message}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </section>
          </aside>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-[-12000px] top-0"
      >
        {project.recipients.map((recipient) => (
          <InvitationTemplate
            key={recipient.id}
            ref={(element) => registerExportRef(recipient.id, element)}
            event={project.event}
            recipient={recipient}
            template={GRADUATION_TEMPLATE}
            backgroundUrl={backgroundAsset?.objectUrl}
            backgroundSettings={project.backgroundSettings}
            cardStyle={project.cardStyle}
            exportMode
          />
        ))}
      </div>
    </main>
  )
}

function updateEventDetails(
  event: EventDetails,
  field: keyof EventDetails,
  value: string | undefined
): EventDetails {
  const cleanEvent: EventDetails = {
    graduateName: event.graduateName,
    eventDate: event.eventDate,
    ...(event.schoolName !== undefined ? { schoolName: event.schoolName } : {}),
    ...(event.venue !== undefined ? { venue: event.venue } : {}),
    ...(event.contact !== undefined ? { contact: event.contact } : {}),
  }

  switch (field) {
    case "graduateName":
      return { ...cleanEvent, graduateName: value ?? "" }
    case "eventDate":
      return { ...cleanEvent, eventDate: value ?? "" }
    case "schoolName":
      return { ...cleanEvent, schoolName: value ?? "" }
    case "venue":
      return { ...cleanEvent, venue: value ?? "" }
    case "contact":
      return { ...cleanEvent, contact: value ?? "" }
  }
}

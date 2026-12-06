"use client"

import { useCallback, useState } from "react"
import { toast } from "sonner"
import type { GeneratedInvitation, TemplateDefinition } from "../domain/types"
import { createInvitationArchiveFileName } from "../domain/file-names"
import { createInvitationPdf, createInvitationZip, downloadBlob } from "../lib/export-files"

type UseDownloadsOptions = {
  generated: GeneratedInvitation[]
  graduateName: string
  template: TemplateDefinition
}

export function useDownloads({ generated, graduateName, template }: UseDownloadsOptions) {
  const [isCreatingZip, setIsCreatingZip] = useState(false)
  const [zipProgress, setZipProgress] = useState(0)

  const downloadZip = useCallback(async () => {
    if (generated.length === 0 || isCreatingZip) return
    setIsCreatingZip(true)
    setZipProgress(0)

    try {
      const archive = await createInvitationZip(generated, setZipProgress)
      downloadBlob(archive, createInvitationArchiveFileName(graduateName))
      toast.success("Đã tải tệp ZIP chứa các thiệp đã tạo.")
    } catch (cause) {
      console.error("Invitation ZIP creation failed", cause)
      toast.error("Không thể đóng gói các tấm thiệp. Vui lòng thử tải từng ảnh.")
    } finally {
      setIsCreatingZip(false)
    }
  }, [generated, graduateName, isCreatingZip])

  const downloadOne = useCallback((invitation: GeneratedInvitation) => {
    try {
      downloadBlob(invitation.blob, invitation.fileName)
      toast.success("Đã tải ảnh PNG.")
    } catch (cause) {
      console.error("Invitation PNG download failed", cause)
      toast.error("Không thể tải ảnh PNG. Vui lòng thử lại.")
    }
  }, [])

  const downloadPdf = useCallback(async (invitation: GeneratedInvitation) => {
    try {
      const pdf = await createInvitationPdf(invitation.blob, template.printSizeMm.width, template.printSizeMm.height)
      downloadBlob(pdf, `${invitation.baseName}.pdf`)
      toast.success("Đã tải tệp PDF.")
    } catch (cause) {
      console.error("Invitation PDF creation failed", cause)
      toast.error("Không thể tạo PDF. Vui lòng thử lại.")
    }
  }, [template.printSizeMm.height, template.printSizeMm.width])

  return { isCreatingZip, zipProgress, downloadZip, downloadOne, downloadPdf }
}

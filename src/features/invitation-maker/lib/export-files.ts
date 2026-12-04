import JSZip from "jszip"
import jsPDF from "jspdf"
import type { GeneratedInvitation } from "../domain/types"

export function downloadBlob(blob: Blob, fileName: string): string {
  const objectUrl = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = objectUrl
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  link.remove()
  return objectUrl
}

export async function createInvitationPdf(png: Blob, width: number, height: number): Promise<Blob> {
  const pdf = new jsPDF({ orientation: "portrait", unit: "px", format: [width, height] })
  const pngBytes = new Uint8Array(await png.arrayBuffer())
  pdf.addImage(pngBytes, "PNG", 0, 0, width, height)
  return pdf.output("blob")
}

export async function createInvitationZip(
  invitations: GeneratedInvitation[],
  onProgress: (percent: number) => void
): Promise<Blob> {
  const archive = new JSZip()
  for (const invitation of invitations) {
    archive.file(invitation.fileName, invitation.blob)
  }

  return archive.generateAsync(
    {
      type: "blob",
      compression: "DEFLATE",
      compressionOptions: { level: 6 },
    },
    ({ percent }) => onProgress(percent)
  )
}

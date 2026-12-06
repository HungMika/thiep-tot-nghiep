import type { GeneratedInvitation } from "../domain/types"

export function downloadBlob(blob: Blob, fileName: string): void {
  const objectUrl = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = objectUrl
  link.download = fileName
  try {
    document.body.appendChild(link)
    link.click()
  } finally {
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
  }
}

export async function createInvitationPdf(png: Blob, widthMm: number, heightMm: number): Promise<Blob> {
  const { jsPDF } = await import("jspdf")
  const pdf = new jsPDF({
    orientation: widthMm > heightMm ? "landscape" : "portrait",
    unit: "mm",
    format: [widthMm, heightMm],
  })
  const pngBytes = new Uint8Array(await png.arrayBuffer())
  pdf.addImage(pngBytes, "PNG", 0, 0, widthMm, heightMm)
  return pdf.output("blob")
}

export async function createInvitationZip(
  invitations: GeneratedInvitation[],
  onProgress: (percent: number) => void
): Promise<Blob> {
  const { default: JSZip } = await import("jszip")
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

import { getFontEmbedCSS, toPng } from "html-to-image"
import { CARD_FONTS } from "../config/card-style"

export async function renderInvitationPng(
  element: HTMLElement,
  pixelRatio: number
): Promise<Blob> {
  await document.fonts.ready
  const titleElement = element.querySelector(".invitation-graduate")
  if (!titleElement) throw new Error("Không tìm thấy tên trên mẫu thiệp.")

  const vietnameseSample = CARD_FONTS[0].sample
  const titleFontFamily = getComputedStyle(titleElement).fontFamily
  const bodyFontFamily = getComputedStyle(element).fontFamily
  const [titleFaces, bodyFaces] = await Promise.all([
    document.fonts.load(`700 32px ${titleFontFamily}`, vietnameseSample),
    document.fonts.load(`400 16px ${bodyFontFamily}`, vietnameseSample),
  ])
  if (titleFaces.length === 0 || bodyFaces.length === 0) {
    throw new Error("Không thể tải đủ bộ chữ tiếng Việt cho mẫu thiệp.")
  }
  await document.fonts.ready

  const restoreImageSources = await inlineBlobImages(element)
  try {
    const images = Array.from(element.querySelectorAll("img"))
    await Promise.all(images.map((image) => image.decode()))

    const fontEmbedCSS = await getFontEmbedCSS(element)
    const dataUrl = await toPng(element, {
      pixelRatio,
      cacheBust: true,
      backgroundColor: getComputedStyle(element).backgroundColor,
      fontEmbedCSS,
    })
    const response = await fetch(dataUrl)
    const blob = await response.blob()

    if (blob.type !== "image/png") {
      throw new Error("Không thể tạo tệp PNG từ mẫu thiệp.")
    }

    return blob
  } finally {
    restoreImageSources()
  }
}

async function inlineBlobImages(element: HTMLElement): Promise<() => void> {
  const images = Array.from(element.querySelectorAll<HTMLImageElement>("img"))
    .filter((image) => image.src.startsWith("blob:"))
  const originalSources = images.map((image) => image.src)
  const restore = () => images.forEach((image, index) => { image.src = originalSources[index] })

  try {
    for (const image of images) {
      const response = await fetch(image.src)
      if (!response.ok) throw new Error("Không thể đọc ảnh nền đã chọn.")
      image.src = await readBlobAsDataUrl(await response.blob())
      await image.decode()
    }
  } catch (error) {
    restore()
    throw error
  }

  return restore
}

function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result)
      else reject(new Error("Không thể chuẩn bị ảnh nền để xuất."))
    }
    reader.onerror = () => reject(new Error("Không thể chuẩn bị ảnh nền để xuất."))
    reader.readAsDataURL(blob)
  })
}

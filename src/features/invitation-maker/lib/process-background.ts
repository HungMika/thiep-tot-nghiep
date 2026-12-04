const ACCEPTED_TYPES = new Set(["image/png", "image/jpeg", "image/webp", "image/jpg"])
const ACCEPTED_EXTENSIONS = /\.(png|jpe?g|webp)$/i
const MAX_FILE_BYTES = 15 * 1024 * 1024
const MAX_IMAGE_PIXELS = 32_000_000
const MAX_OUTPUT_EDGE = 3000
const WEBP_QUALITY = 0.88

export type ProcessedBackground = {
  renderBlob: Blob
  width: number
  height: number
}

export async function processBackground(file: File): Promise<ProcessedBackground> {
  const acceptedType = ACCEPTED_TYPES.has(file.type.toLowerCase())
  const hasNoTypeButKnownExtension = !file.type && ACCEPTED_EXTENSIONS.test(file.name)
  if (!acceptedType && !hasNoTypeButKnownExtension) {
    throw new Error("Chỉ hỗ trợ ảnh PNG, JPG, JPEG hoặc WebP.")
  }

  if (file.size === 0) {
    throw new Error("Tệp ảnh đang trống. Vui lòng chọn ảnh khác.")
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new Error("Ảnh cần có dung lượng không vượt quá 15 MB.")
  }
  if (typeof createImageBitmap !== "function") {
    throw new Error("Trình duyệt này chưa hỗ trợ xử lý ảnh. Vui lòng thử trình duyệt mới hơn.")
  }

  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" })
  } catch {
    throw new Error("Không thể đọc ảnh này. Vui lòng chọn tệp PNG, JPG hoặc WebP khác.")
  }

  try {
    const { width, height } = bitmap
    if (width * height > MAX_IMAGE_PIXELS) {
      throw new Error("Kích thước ảnh quá lớn. Vui lòng chọn ảnh có tối đa 32 megapixel.")
    }

    const scale = Math.min(1, MAX_OUTPUT_EDGE / Math.max(width, height))
    const outputWidth = Math.max(1, Math.round(width * scale))
    const outputHeight = Math.max(1, Math.round(height * scale))
    const canvas = document.createElement("canvas")
    canvas.width = outputWidth
    canvas.height = outputHeight

    const context = canvas.getContext("2d")
    if (!context) {
      throw new Error("Trình duyệt không thể mở bộ xử lý ảnh. Vui lòng thử lại.")
    }

    context.drawImage(bitmap, 0, 0, outputWidth, outputHeight)
    const optimizedBlob = await canvasToWebp(canvas)
    canvas.width = 0
    canvas.height = 0

    const needsResize = scale < 1
    const renderBlob = optimizedBlob?.type === "image/webp" &&
      (optimizedBlob.size < file.size || needsResize)
      ? optimizedBlob
      : file

    return { renderBlob, width, height }
  } finally {
    bitmap.close()
  }
}

function canvasToWebp(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob(resolve, "image/webp", WEBP_QUALITY)
  })
}

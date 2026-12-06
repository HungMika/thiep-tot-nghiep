const ACCEPTED_TYPES = new Set(["image/png", "image/jpeg", "image/webp", "image/jpg"])
const ACCEPTED_EXTENSIONS = /\.(png|jpe?g|webp)$/i
const MAX_FILE_BYTES = 15 * 1024 * 1024
const MAX_IMAGE_PIXELS = 32_000_000
const MAX_OUTPUT_EDGE = 3000
const WEBP_QUALITY = 0.88
const JPEG_FALLBACK_QUALITY = 0.9
const HEADER_READ_BYTES = 64 * 1024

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

  const headerSize = await readImageDimensionsFromHeader(file)
  if (headerSize && headerSize.width * headerSize.height > MAX_IMAGE_PIXELS) {
    throw new Error("Kích thước ảnh quá lớn. Vui lòng chọn ảnh có tối đa 32 megapixel.")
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
    const optimizedBlob = await encodeCanvas(canvas)
    canvas.width = 0
    canvas.height = 0

    const needsResize = scale < 1
    const renderBlob = needsResize
      ? optimizedBlob ?? file
      : optimizedBlob?.type === "image/webp" && optimizedBlob.size < file.size
        ? optimizedBlob
        : file

    return { renderBlob, width, height }
  } finally {
    bitmap.close()
  }
}

async function encodeCanvas(canvas: HTMLCanvasElement): Promise<Blob | null> {
  const webpBlob = await canvasToBlob(canvas, "image/webp", WEBP_QUALITY)
  if (webpBlob?.type === "image/webp") return webpBlob
  return canvasToBlob(canvas, "image/jpeg", JPEG_FALLBACK_QUALITY)
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob(resolve, type, quality)
  })
}

async function readImageDimensionsFromHeader(file: File): Promise<{ width: number; height: number } | null> {
  try {
    const buffer = await file.slice(0, HEADER_READ_BYTES).arrayBuffer()
    const view = new DataView(buffer)
    return readPngDimensions(view) ?? readJpegDimensions(view) ?? readWebpDimensions(view)
  } catch {
    return null
  }
}

function readPngDimensions(view: DataView): { width: number; height: number } | null {
  if (view.byteLength < 24) return null
  if (
    view.getUint8(0) !== 0x89 ||
    view.getUint8(1) !== 0x50 ||
    view.getUint8(2) !== 0x4e ||
    view.getUint8(3) !== 0x47
  ) {
    return null
  }

  const width = view.getUint32(16)
  const height = view.getUint32(20)
  return width > 0 && height > 0 ? { width, height } : null
}

function readJpegDimensions(view: DataView): { width: number; height: number } | null {
  if (view.byteLength < 4 || view.getUint8(0) !== 0xff || view.getUint8(1) !== 0xd8) return null

  let offset = 2
  while (offset + 4 <= view.byteLength) {
    if (view.getUint8(offset) !== 0xff) {
      offset += 1
      continue
    }

    let marker = view.getUint8(offset + 1)
    while (marker === 0xff && offset + 2 < view.byteLength) {
      offset += 1
      marker = view.getUint8(offset + 1)
    }

    if (marker === 0xd8 || marker === 0xd9 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      offset += 2
      continue
    }

    if (offset + 4 > view.byteLength) return null
    const length = view.getUint16(offset + 2)
    if (length < 2) return null

    if (isJpegStartOfFrame(marker)) {
      if (offset + 9 > view.byteLength) return null
      const height = view.getUint16(offset + 5)
      const width = view.getUint16(offset + 7)
      return width > 0 && height > 0 ? { width, height } : null
    }

    offset += 2 + length
  }

  return null
}

function isJpegStartOfFrame(marker: number): boolean {
  return (marker >= 0xc0 && marker <= 0xc3) ||
    (marker >= 0xc5 && marker <= 0xc7) ||
    (marker >= 0xc9 && marker <= 0xcb) ||
    (marker >= 0xcd && marker <= 0xcf)
}

function readWebpDimensions(view: DataView): { width: number; height: number } | null {
  if (view.byteLength < 30) return null
  if (readFourCC(view, 0) !== "RIFF" || readFourCC(view, 8) !== "WEBP") return null

  const chunk = readFourCC(view, 12)
  if (chunk === "VP8X") {
    const width = 1 + (view.getUint8(24) | (view.getUint8(25) << 8) | (view.getUint8(26) << 16))
    const height = 1 + (view.getUint8(27) | (view.getUint8(28) << 8) | (view.getUint8(29) << 16))
    return width > 0 && height > 0 ? { width, height } : null
  }

  if (chunk === "VP8L") {
    if (view.byteLength < 25 || view.getUint8(20) !== 0x2f) return null
    const bits = view.getUint32(21, true)
    const width = (bits & 0x3fff) + 1
    const height = ((bits >>> 14) & 0x3fff) + 1
    return { width, height }
  }

  if (chunk === "VP8 ") {
    const width = view.getUint16(26, true) & 0x3fff
    const height = view.getUint16(28, true) & 0x3fff
    return width > 0 && height > 0 ? { width, height } : null
  }

  return null
}

function readFourCC(view: DataView, offset: number): string {
  return String.fromCharCode(
    view.getUint8(offset),
    view.getUint8(offset + 1),
    view.getUint8(offset + 2),
    view.getUint8(offset + 3)
  )
}

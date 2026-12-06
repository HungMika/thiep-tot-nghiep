import { getFontEmbedCSS, toBlob } from "html-to-image"
import type { CardStyle } from "../domain/types"
import { getCardFont } from "../config/card-fonts"

export type InvitationRenderErrorKind = "background" | "font" | "image" | "capture"

export class InvitationRenderError extends Error {
  readonly kind: InvitationRenderErrorKind

  constructor(kind: InvitationRenderErrorKind, cause: unknown) {
    super("INVITATION_RENDER_FAILED", { cause })
    this.name = "InvitationRenderError"
    this.kind = kind
  }
}

export async function blobToDataUrl(blob: Blob, signal: AbortSignal): Promise<string> {
  throwIfAborted(signal)

  try {
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      const cleanup = () => signal.removeEventListener("abort", handleAbort)
      const handleAbort = () => {
        reader.abort()
        cleanup()
        reject(createAbortError())
      }

      reader.onload = () => {
        cleanup()
        if (typeof reader.result === "string") resolve(reader.result)
        else reject(new Error("Không thể chuẩn bị ảnh nền để xuất."))
      }
      reader.onerror = () => {
        cleanup()
        reject(reader.error ?? new Error("Không thể đọc ảnh nền đã chọn."))
      }
      reader.onabort = () => {
        cleanup()
        reject(createAbortError())
      }

      signal.addEventListener("abort", handleAbort, { once: true })
      reader.readAsDataURL(blob)
    })
  } catch (cause) {
    if (isAbortError(cause)) throw cause
    throw new InvitationRenderError("background", cause)
  }
}

export async function createFontEmbedCss(
  element: HTMLElement,
  cardStyle: CardStyle,
  signal: AbortSignal
): Promise<string> {
  try {
    throwIfAborted(signal)
    await waitForAbort(document.fonts.ready, signal)

    const titleFont = getCardFont(cardStyle.titleFontId)
    const bodyFont = getCardFont(cardStyle.bodyFontId)
    const [titleFaces, bodyFaces] = await waitForAbort(Promise.all([
      document.fonts.load(`700 32px ${titleFont.nextFont.style.fontFamily}`, titleFont.sample),
      document.fonts.load(`400 16px ${bodyFont.nextFont.style.fontFamily}`, bodyFont.sample),
    ]), signal)
    if (titleFaces.length === 0 || bodyFaces.length === 0) {
      throw new Error("Không thể tải đủ bộ chữ tiếng Việt cho mẫu thiệp.")
    }

    await waitForAbort(document.fonts.ready, signal)
    return await waitForAbort(getFontEmbedCSS(element), signal)
  } catch (cause) {
    if (isAbortError(cause)) throw cause
    throw new InvitationRenderError("font", cause)
  }
}

export async function renderInvitationPng(
  element: HTMLElement,
  pixelRatio: number,
  fontEmbedCSS: string,
  backgroundColor: string,
  signal: AbortSignal
): Promise<Blob> {
  throwIfAborted(signal)
  try {
    const images = Array.from(element.querySelectorAll("img"))
    await waitForAbort(Promise.all(images.map((image) => image.decode())), signal)
  } catch (cause) {
    if (isAbortError(cause)) throw cause
    throw new InvitationRenderError("image", cause)
  }

  throwIfAborted(signal)
  try {
    const blob = await toBlob(element, {
      pixelRatio,
      backgroundColor,
      fontEmbedCSS,
    })
    throwIfAborted(signal)
    if (!blob || blob.type !== "image/png") {
      throw new Error("Không thể tạo tệp PNG từ mẫu thiệp.")
    }
    return blob
  } catch (cause) {
    if (isAbortError(cause)) throw cause
    throw new InvitationRenderError("capture", cause)
  }
}

export function waitForTemplateFit(element: HTMLElement, signal: AbortSignal, timeoutMs = 10000): Promise<void> {
  throwIfAborted(signal)
  if (element.dataset.fitReady !== "false") return Promise.resolve()

  return new Promise<void>((resolve, reject) => {
    const observer = new MutationObserver(() => {
      if (element.dataset.fitReady === "false") return
      cleanup()
      resolve()
    })
    const handleAbort = () => {
      cleanup()
      reject(createAbortError())
    }
    const timeout = window.setTimeout(() => {
      cleanup()
      reject(new InvitationRenderError("font", new Error("Fit timeout")))
    }, timeoutMs)
    const cleanup = () => {
      observer.disconnect()
      window.clearTimeout(timeout)
      signal.removeEventListener("abort", handleAbort)
    }

    observer.observe(element, { attributes: true, attributeFilter: ["data-fit-ready"] })
    signal.addEventListener("abort", handleAbort, { once: true })
  })
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError"
}

export function throwIfAborted(signal: AbortSignal): void {
  if (signal.aborted) throw createAbortError()
}

function waitForAbort<T>(promise: Promise<T>, signal: AbortSignal): Promise<T> {
  if (signal.aborted) return Promise.reject(createAbortError())

  return new Promise<T>((resolve, reject) => {
    const cleanup = () => signal.removeEventListener("abort", handleAbort)
    const handleAbort = () => {
      cleanup()
      reject(createAbortError())
    }

    signal.addEventListener("abort", handleAbort, { once: true })
    promise.then(
      (value) => {
        cleanup()
        resolve(value)
      },
      (error: unknown) => {
        cleanup()
        reject(error)
      }
    )
  })
}

function createAbortError(): DOMException {
  return new DOMException("The operation was aborted.", "AbortError")
}

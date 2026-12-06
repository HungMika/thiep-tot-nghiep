"use client"

import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import type { BackgroundAsset } from "../domain/types"
import { processBackground } from "../lib/process-background"

type UseBackgroundAssetOptions = {
  onAssetChange: () => void
}

export function useBackgroundAsset({ onAssetChange }: UseBackgroundAssetOptions) {
  const [asset, setAsset] = useState<BackgroundAsset | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)

  useEffect(() => {
    if (!asset) return
    const objectUrl = asset.objectUrl
    return () => URL.revokeObjectURL(objectUrl)
  }, [asset])

  const selectFile = useCallback(async (file: File) => {
    setError(null)
    setIsProcessing(true)

    try {
      const processed = await processBackground(file)
      setAsset({
        originalFile: file,
        renderBlob: processed.renderBlob,
        objectUrl: URL.createObjectURL(processed.renderBlob),
        width: processed.width,
        height: processed.height,
      })
      onAssetChange()
    } catch (cause) {
      const message = cause instanceof Error
        ? cause.message
        : "Không thể xử lý ảnh đã chọn. Vui lòng thử lại."
      setError(message)
      toast.error(message)
    } finally {
      setIsProcessing(false)
    }
  }, [onAssetChange])

  const remove = useCallback(() => {
    setError(null)
    setAsset(null)
    onAssetChange()
  }, [onAssetChange])

  return { asset, error, isProcessing, selectFile, remove }
}

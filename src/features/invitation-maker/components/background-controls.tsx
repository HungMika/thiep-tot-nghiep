"use client"

/* eslint-disable @next/next/no-img-element -- The selected image is a local Blob URL. */

import { useRef, useState } from "react"
import { ImagePlus, LoaderCircle, RotateCcw, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DEFAULT_BACKGROUND_SETTINGS } from "../config/background-settings"
import type { BackgroundAsset, BackgroundSettings } from "../domain/types"
import { RangeField } from "./form-fields"

type BackgroundControlsProps = {
  asset: BackgroundAsset | null
  settings: BackgroundSettings
  error: string | null
  isProcessing: boolean
  disabled: boolean
  stepNumber: number
  onFile: (file: File) => void
  onRemove: () => void
  onSettingsChange: (settings: BackgroundSettings) => void
}

export function BackgroundControls({
  asset,
  settings,
  error,
  isProcessing,
  disabled,
  stepNumber,
  onFile,
  onRemove,
  onSettingsChange,
}: BackgroundControlsProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  function acceptFile(file: File | undefined) {
    if (file) onFile(file)
  }

  return (
    <section className="maker-panel">
      <div className="maker-section-heading">
        <span className="maker-section-icon"><ImagePlus size={18} /></span>
        <div>
          <p className="maker-eyebrow">BƯỚC {stepNumber} · ẢNH NỀN RIÊNG</p>
          <h2>Chọn ảnh cho tấm thiệp</h2>
        </div>
        <span className="ml-auto rounded-full bg-(--maker-surface-cream) px-2.5 py-1 text-xs font-medium text-(--maker-text-accent)">Tùy chọn</span>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
        className="sr-only"
        disabled={disabled || isProcessing}
        onChange={(event) => {
          acceptFile(event.target.files?.[0])
          event.currentTarget.value = ""
        }}
        aria-label="Chọn ảnh nền"
      />

      {asset ? (
        <div className="flex items-center gap-3 rounded-2xl border border-(--maker-border-warm) bg-(--maker-surface-soft) p-3">
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-(--maker-surface-beige)">
            <img src={asset.objectUrl} alt="Ảnh nền đã chọn" className="h-full w-full object-cover" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-(--maker-ink)">{asset.originalFile.name}</p>
            <p className="mt-1 text-xs text-(--maker-text-muted-soft)">
              {asset.width.toLocaleString("vi-VN")} × {asset.height.toLocaleString("vi-VN")} px
              {asset.renderBlob.type === "image/webp" && " · Đã tối ưu trong trình duyệt"}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="maker-icon-button"
            aria-label="Xóa ảnh nền"
            title="Xóa ảnh nền"
            disabled={disabled || isProcessing}
            onClick={onRemove}
          >
            <Trash2 size={16} />
          </Button>
        </div>
      ) : (
        <button
          type="button"
          className={`maker-dropzone ${isDragging ? "maker-dropzone-active" : ""} cursor-pointer`}
          disabled={disabled || isProcessing}
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => {
            event.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsDragging(false)
          }}
          onDrop={(event) => {
            event.preventDefault()
            setIsDragging(false)
            acceptFile(event.dataTransfer.files[0])
          }}
        >
          <span className="maker-upload-icon">
            {isProcessing ? <LoaderCircle size={22} className="animate-spin" /> : <ImagePlus size={22} />}
          </span>
          <span className="font-semibold text-(--maker-ink)">
            {isProcessing ? "Đang xử lý ảnh…" : "Tải ảnh lên hoặc kéo thả vào đây"}
          </span>
          <span className="text-xs text-(--maker-text-muted-soft)">PNG, JPG hoặc WebP</span>
        </button>
      )}

      {error && <p className="maker-error" role="alert">{error}</p>}
      <p className="maker-help">Ảnh được xử lý ngay trên thiết bị của bạn, không tải lên máy chủ.</p>

      {asset && (
        <div className="mt-5 space-y-4 border-t border-(--maker-border-soft) pt-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-(--maker-ink)">Điều chỉnh khung ảnh</p>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="maker-quiet-button"
              onClick={() => onSettingsChange({ ...DEFAULT_BACKGROUND_SETTINGS })}
              disabled={disabled}
            >
              <RotateCcw size={14} /> Đặt lại
            </Button>
          </div>
          <RangeField
            label="Vị trí ngang"
            value={settings.positionX}
            min={0}
            max={100}
            suffix="%"
            disabled={disabled}
            onChange={(value) => onSettingsChange({ ...settings, positionX: value })}
          />
          <RangeField
            label="Vị trí dọc"
            value={settings.positionY}
            min={0}
            max={100}
            suffix="%"
            disabled={disabled}
            onChange={(value) => onSettingsChange({ ...settings, positionY: value })}
          />
          <RangeField
            label="Thu phóng"
            value={settings.zoom}
            min={1}
            max={2}
            step={0.05}
            suffix="×"
            disabled={disabled}
            onChange={(value) => onSettingsChange({ ...settings, zoom: value })}
          />
          <RangeField
            label="Làm mờ ảnh nền"
            value={settings.blur}
            min={0}
            max={20}
            suffix=""
            disabled={disabled}
            onChange={(value) => onSettingsChange({ ...settings, blur: value })}
          />
        </div>
      )}
    </section>
  )
}

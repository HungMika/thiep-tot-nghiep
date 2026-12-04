"use client"

/* eslint-disable @next/next/no-img-element -- The selected image is a local Blob URL. */

import { useRef, useState } from "react"
import { ImagePlus, LoaderCircle, RotateCcw, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { BackgroundAsset, BackgroundSettings } from "../domain/types"

type BackgroundControlsProps = {
  asset: BackgroundAsset | null
  settings: BackgroundSettings
  error: string | null
  isProcessing: boolean
  disabled: boolean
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
          <p className="maker-eyebrow">ẢNH NỀN RIÊNG</p>
          <h2>Chọn ảnh cho tấm thiệp</h2>
        </div>
        <span className="ml-auto rounded-full bg-[#F8EEE2] px-2.5 py-1 text-xs font-medium text-[#805D43]">Tùy chọn</span>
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
        <div className="flex items-center gap-3 rounded-2xl border border-[#EEDCC8] bg-[#FFFCF8] p-3">
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#F5E8D9]">
            <img src={asset.objectUrl} alt="Ảnh nền đã chọn" className="h-full w-full object-cover" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-[#493528]">{asset.originalFile.name}</p>
            <p className="mt-1 text-xs text-[#8B705C]">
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
          className={`maker-dropzone ${isDragging ? "maker-dropzone-active" : ""}`}
          disabled={disabled || isProcessing}
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => {
            event.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(event) => {
            event.preventDefault()
            setIsDragging(false)
            acceptFile(event.dataTransfer.files[0])
          }}
        >
          <span className="maker-upload-icon">
            {isProcessing ? <LoaderCircle size={22} className="animate-spin" /> : <ImagePlus size={22} />}
          </span>
          <span className="font-semibold text-[#493528]">
            {isProcessing ? "Đang xử lý ảnh…" : "Tải ảnh lên hoặc kéo thả vào đây"}
          </span>
          <span className="text-xs text-[#8B705C]">PNG, JPG hoặc WebP · Tối đa 15 MB</span>
        </button>
      )}

      {error && <p className="maker-error" role="alert">{error}</p>}
      <p className="maker-help">Ảnh được xử lý ngay trên thiết bị của bạn, không tải lên máy chủ.</p>

      {asset && (
        <div className="mt-5 space-y-4 border-t border-[#F0E4D8] pt-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-[#493528]">Điều chỉnh khung ảnh</p>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="maker-quiet-button"
              onClick={() => onSettingsChange({ positionX: 50, positionY: 45, zoom: 1, blur: 0, edgeFade: 30 })}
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
            value={settings.blur ?? 0}
            min={0}
            max={20}
            suffix=""
            disabled={disabled}
            onChange={(value) => onSettingsChange({ ...settings, blur: value })}
          />
          <RangeField
            label="Làm mờ viền ảnh"
            value={settings.edgeFade ?? 30}
            min={0}
            max={100}
            suffix="%"
            disabled={disabled}
            onChange={(value) => onSettingsChange({ ...settings, edgeFade: value })}
          />
        </div>
      )}
    </section>
  )
}

type RangeFieldProps = {
  label: string
  value: number
  min: number
  max: number
  step?: number
  suffix: string
  disabled: boolean
  onChange: (value: number) => void
}

function RangeField({ label, value, min, max, step = 1, suffix, disabled, onChange }: RangeFieldProps) {
  return (
    <label className="grid grid-cols-[100px_minmax(0,1fr)_44px] items-center gap-3 text-xs text-[#765E4C]">
      <span>{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-2 w-full cursor-pointer accent-[#BD8152] disabled:cursor-not-allowed"
        aria-label={label}
      />
      <span className="text-right font-medium tabular-nums">{value}{suffix}</span>
    </label>
  )
}

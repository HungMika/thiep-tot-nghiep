"use client"

import { Check, ChevronDown, Palette, Plus, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { getContrastRatio } from "../domain/color-contrast"
import type { CardColorRole, CardFontId, CardStyle } from "../domain/types"
import { CARD_COLOR_SWATCHES, CARD_FONTS, CARD_THEME_PRESETS, DEFAULT_CARD_STYLE } from "../config/card-style"
import { CARD_FONT_VARIABLE_CLASSES } from "../config/card-fonts"

type DesignControlsProps = {
  cardStyle: CardStyle
  disabled: boolean
  onChange: (style: CardStyle) => void
  onReset: () => void
}

const COLOR_ROLES: { id: CardColorRole; label: string }[] = [
  { id: "background", label: "Màu nền thiệp" },
  { id: "accent", label: "Màu nhấn" },
  { id: "titleText", label: "Màu chữ tiêu đề" },
  { id: "bodyText", label: "Màu chữ nội dung" },
  { id: "photoOverlay", label: "Màu lớp phủ ảnh" },
]

export function DesignControls({ cardStyle, disabled, onChange, onReset }: DesignControlsProps) {
  const contrastRatio = getContrastRatio(cardStyle.colors.bodyText, cardStyle.colors.background)
  const bodyBlend = cardStyle.bodyBlend ?? DEFAULT_CARD_STYLE.bodyBlend

  function selectPreset(presetId: string) {
    const preset = CARD_THEME_PRESETS.find((item) => item.presetId === presetId)
    if (!preset) return
    onChange({
      presetId: preset.presetId,
      titleFontId: preset.titleFontId,
      bodyFontId: preset.bodyFontId,
      colors: { ...preset.colors },
      shadeOpacity: preset.shadeOpacity,
      bodyBlend: { ...preset.bodyBlend },
    })
  }

  function updateFont(role: "titleFontId" | "bodyFontId", fontId: CardFontId) {
    onChange({ ...cardStyle, presetId: "custom", [role]: fontId })
  }

  function updateColor(role: CardColorRole, color: string) {
    onChange({
      ...cardStyle,
      presetId: "custom",
      colors: { ...cardStyle.colors, [role]: color },
    })
  }

  function updateShadeOpacity(value: number) {
    onChange({ ...cardStyle, presetId: "custom", shadeOpacity: value })
  }

  function updateBodyBlend(role: "bodyEdgeBlur" | "bodyEdgeFade", value: number) {
    onChange({
      ...cardStyle,
      presetId: "custom",
      bodyBlend: { ...bodyBlend, [role]: value },
    })
  }

  return (
    <section className="maker-panel">
      <div className="maker-section-heading">
        <span className="maker-section-icon"><Palette size={18} /></span>
        <div>
          <p className="maker-eyebrow">BƯỚC 3 · TÙY CHỈNH GIAO DIỆN</p>
          <h2>Phong cách tấm thiệp</h2>
        </div>
      </div>

      <fieldset className="min-w-0" disabled={disabled}>
        <legend className="maker-label mb-2">Mẫu phối màu</legend>
        <div className="grid grid-cols-2 gap-2">
          {CARD_THEME_PRESETS.map((preset) => (
            <button
              key={preset.presetId}
              type="button"
              className={`min-w-0 rounded-xl border p-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B6843] ${cardStyle.presetId === preset.presetId ? "border-[#B7794E] bg-[#FFF8F0]" : "border-[#E8D9C7] bg-white hover:bg-[#FFFCF8]"}`}
              aria-pressed={cardStyle.presetId === preset.presetId}
              onClick={() => selectPreset(preset.presetId)}
            >
              <span className="mb-2 flex h-3 overflow-hidden rounded-full" aria-hidden="true">
                <span className="flex-1" style={{ backgroundColor: preset.colors.background }} />
                <span className="flex-1" style={{ backgroundColor: preset.colors.accent }} />
                <span className="flex-1" style={{ backgroundColor: preset.colors.titleText }} />
                <span className="flex-1" style={{ backgroundColor: preset.colors.bodyText }} />
                <span className="flex-1" style={{ backgroundColor: preset.colors.photoOverlay }} />
              </span>
              <span className="block truncate text-xs font-semibold text-[#574332]">{preset.name}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <FontDropdown
        label="Phông chữ tiêu đề"
        value={cardStyle.titleFontId}
        disabled={disabled}
        onChange={(fontId) => updateFont("titleFontId", fontId)}
      />

      <FontDropdown
        label="Phông chữ nội dung"
        value={cardStyle.bodyFontId}
        disabled={disabled}
        onChange={(fontId) => updateFont("bodyFontId", fontId)}
      />

      <div className="mt-5 space-y-4">
        {COLOR_ROLES.map((role) => (
          <fieldset key={role.id} className="min-w-0" disabled={disabled}>
            <legend className="maker-label mb-2">{role.label}</legend>
            <div className="flex flex-wrap gap-2">
              {CARD_COLOR_SWATCHES[role.id].map((swatch) => {
                const selected = cardStyle.colors[role.id].toLowerCase() === swatch.hex.toLowerCase()
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    className={`flex size-10 shrink-0 items-center justify-center rounded-lg border-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B6843] ${selected ? "border-[#493528] ring-2 ring-[#D3AF8C]" : "border-white ring-1 ring-[#D9CABC]"}`}
                    style={{ backgroundColor: swatch.hex }}
                    aria-label={`${swatch.name}, mã màu ${swatch.hex}`}
                    aria-pressed={selected}
                    title={`${swatch.name} · ${swatch.hex}`}
                    onClick={() => updateColor(role.id, swatch.hex)}
                  >
                    {selected && <Check size={17} aria-hidden="true" className={isLightColor(swatch.hex) ? "text-[#493528]" : "text-white"} />}
                  </button>
                )
              })}
              <label className="relative flex h-10 min-w-[88px] cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-[#B9A38F] bg-white px-2 text-[#574332] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#9B6843]">
                <input
                  type="color"
                  value={cardStyle.colors[role.id]}
                  onChange={(event) => updateColor(role.id, event.target.value)}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  aria-label={`Màu khác, mã màu ${cardStyle.colors[role.id]}`}
                />
                {isCustomColor(role.id, cardStyle) ? <Check size={14} aria-hidden="true" /> : <Plus size={14} aria-hidden="true" />}
                <span className="min-w-0">
                  <span className="block text-[0.62rem] font-semibold leading-tight">Màu khác</span>
                  <span className="block text-[0.55rem] leading-tight">{cardStyle.colors[role.id].toUpperCase()}</span>
                </span>
              </label>
            </div>
          </fieldset>
        ))}
      </div>

      <label className="mt-5 grid grid-cols-[minmax(0,1fr)_52px] items-center gap-3 text-xs text-[#765E4C]">
        <span>
          <span className="mb-1 block font-semibold">Độ đậm lớp phủ</span>
          <input
            type="range"
            min={0}
            max={80}
            step={1}
            value={cardStyle.shadeOpacity}
            disabled={disabled}
            onChange={(event) => updateShadeOpacity(Number(event.target.value))}
            className="h-2 w-full cursor-pointer accent-[#BD8152] disabled:cursor-not-allowed"
            aria-label="Độ đậm lớp phủ ảnh"
          />
        </span>
        <span className="text-right font-medium tabular-nums">{cardStyle.shadeOpacity}%</span>
      </label>

      <label className="mt-4 grid grid-cols-[minmax(0,1fr)_52px] items-center gap-3 text-xs text-[#765E4C]">
        <span>
          <span className="mb-1 block font-semibold">Làm mờ viền khối nội dung</span>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={bodyBlend.bodyEdgeBlur}
            disabled={disabled}
            onChange={(event) => updateBodyBlend("bodyEdgeBlur", Number(event.target.value))}
            className="h-2 w-full cursor-pointer accent-[#BD8152] disabled:cursor-not-allowed"
            aria-label="Làm mờ viền khối nội dung"
          />
        </span>
        <span className="text-right font-medium tabular-nums">{bodyBlend.bodyEdgeBlur}</span>
      </label>

      <label className="mt-4 grid grid-cols-[minmax(0,1fr)_52px] items-center gap-3 text-xs text-[#765E4C]">
        <span>
          <span className="mb-1 block font-semibold">Độ hòa viền vào ảnh</span>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={bodyBlend.bodyEdgeFade}
            disabled={disabled}
            onChange={(event) => updateBodyBlend("bodyEdgeFade", Number(event.target.value))}
            className="h-2 w-full cursor-pointer accent-[#BD8152] disabled:cursor-not-allowed"
            aria-label="Độ hòa viền vào ảnh"
          />
        </span>
        <span className="text-right font-medium tabular-nums">{bodyBlend.bodyEdgeFade}%</span>
      </label>

      {contrastRatio < 4.5 && (
        <p className="mt-3 rounded-lg border border-[#E9D5AE] bg-[#FFF9E9] px-3 py-2 text-xs leading-5 text-[#725214]" role="status" aria-live="polite">
          Độ tương phản giữa chữ nội dung và nền là {contrastRatio.toFixed(1)}:1. Hãy chọn màu đậm hơn để chữ dễ đọc.
        </p>
      )}

      <Button type="button" variant="outline" className="mt-5 w-full" disabled={disabled} onClick={onReset}>
        <RotateCcw size={15} /> Đặt lại giao diện
      </Button>
    </section>
  )
}

type FontDropdownProps = {
  label: string
  value: CardFontId
  disabled: boolean
  onChange: (fontId: CardFontId) => void
}

function FontDropdown({ label, value, disabled, onChange }: FontDropdownProps) {
  const selectedFont = CARD_FONTS.find((font) => font.id === value) ?? CARD_FONTS[0]

  return (
    <div className="mt-5 min-w-0">
      <p className="maker-label mb-2">{label}</p>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            className="maker-input flex w-full min-w-0 items-center justify-between gap-3 text-left"
            aria-label={label}
          >
            <span
              className={`${CARD_FONT_VARIABLE_CLASSES[selectedFont.id]} min-w-0 truncate`}
              style={{ fontFamily: `var(${selectedFont.cssVar}), Georgia, serif` }}
            >
              {selectedFont.label}
            </span>
            <ChevronDown size={16} aria-hidden="true" className="shrink-0 text-[#8B705C]" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          className="max-h-64 w-[var(--radix-dropdown-menu-trigger-width)] max-w-[calc(100vw-2rem)] overflow-x-hidden overflow-y-auto rounded-xl border border-[#E8D9C7] bg-[#FFFCF8] p-1.5 text-[#493528] shadow-xl"
        >
          <DropdownMenuRadioGroup
            value={value}
            aria-label={label}
            onValueChange={(fontId) => {
              const nextFont = CARD_FONTS.find((font) => font.id === fontId)
              if (nextFont) onChange(nextFont.id)
            }}
          >
            {CARD_FONTS.map((font) => (
              <DropdownMenuRadioItem
                key={font.id}
                value={font.id}
                className="h-auto min-h-11 min-w-0 items-start rounded-lg py-2 pl-2 pr-8 text-[#493528] focus:bg-[#F8EEE2] focus:text-[#493528] data-[state=checked]:bg-[#FFF8F0]"
              >
                <span className={`${CARD_FONT_VARIABLE_CLASSES[font.id]} block min-w-0 flex-1 whitespace-normal`}>
                  <span
                    className="block break-words text-sm font-semibold"
                    style={{ fontFamily: `var(${font.cssVar}), Georgia, serif` }}
                  >
                    {font.label}
                  </span>
                  <span
                    className="block whitespace-normal break-words text-xs leading-5 text-[#765E4C]"
                    style={{ fontFamily: `var(${font.cssVar}), Georgia, serif` }}
                  >
                    {font.sample}
                  </span>
                </span>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

function isCustomColor(role: CardColorRole, style: CardStyle): boolean {
  return !CARD_COLOR_SWATCHES[role].some((swatch) => swatch.hex.toLowerCase() === style.colors[role].toLowerCase())
}

function isLightColor(color: string): boolean {
  return getContrastRatio(color, "#000000") > 10
}

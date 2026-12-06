"use client";

import { Check, ChevronDown, Palette, Plus, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { pickReadableInk, safeContrastRatio } from "../domain/color-contrast";
import type {
  CardColorRole,
  CardStyle,
  TemplateDefinition,
} from "../domain/types";
import { CARD_COLOR_SWATCHES, CARD_THEME_PRESETS } from "../config/card-style";
import { CARD_FONTS, getCardFont } from "../config/card-fonts";
import type { CardFontId } from "../config/card-fonts";

type DesignControlsProps = {
  cardStyle: CardStyle;
  contrastPairs: TemplateDefinition["contrastPairs"];
  disabled: boolean;
  stepNumber: number;
  onChange: (style: CardStyle) => void;
  onReset: () => void;
};

const COLOR_ROLES: { id: CardColorRole; label: string }[] = [
  { id: "background", label: "Màu nền thiệp" },
  { id: "accent", label: "Màu nhấn" },
  { id: "titleText", label: "Màu chữ tiêu đề" },
  { id: "bodyText", label: "Màu chữ nội dung" },
  { id: "photoOverlay", label: "Màu lớp phủ ảnh" },
];

export function DesignControls({
  cardStyle,
  contrastPairs,
  disabled,
  stepNumber,
  onChange,
  onReset,
}: DesignControlsProps) {
  const contrastWarnings = contrastPairs
    .map((pair) => ({
      label: pair.label,
      ratio: safeContrastRatio(
        cardStyle.colors[pair.foreground],
        cardStyle.colors[pair.background],
      ),
      minRatio: pair.minRatio,
    }))
    .filter(
      (pair): pair is { label: string; ratio: number; minRatio: number } =>
        pair.ratio !== null && pair.ratio < pair.minRatio,
    );

  function selectPreset(presetId: string) {
    const preset = CARD_THEME_PRESETS.find(
      (item) => item.presetId === presetId,
    );
    if (!preset) return;
    onChange({
      presetId: preset.presetId,
      titleFontId: preset.titleFontId,
      bodyFontId: preset.bodyFontId,
      colors: { ...preset.colors },
    });
  }

  function updateFont(role: "titleFontId" | "bodyFontId", fontId: CardFontId) {
    onChange({ ...cardStyle, presetId: "custom", [role]: fontId });
  }

  function updateColor(role: CardColorRole, color: string) {
    onChange({
      ...cardStyle,
      presetId: "custom",
      colors: { ...cardStyle.colors, [role]: color },
    });
  }

  return (
    <section className="maker-panel">
      <div className="maker-section-heading">
        <span className="maker-section-icon">
          <Palette size={18} />
        </span>
        <div>
          <p className="maker-eyebrow">
            BƯỚC {stepNumber} · TÙY CHỈNH GIAO DIỆN
          </p>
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
              className={`min-w-0 rounded-xl border p-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--maker-accent-deep) ${cardStyle.presetId === preset.presetId ? "border-(--maker-accent-selected) bg-(--maker-surface-selected)" : "border-(--maker-border) bg-(--maker-white) hover:bg-(--maker-surface-soft)"} cursor-pointer`}
              aria-pressed={cardStyle.presetId === preset.presetId}
              onClick={() => selectPreset(preset.presetId)}
            >
              <span
                className="mb-2 flex h-3 overflow-hidden rounded-full"
                aria-hidden="true"
              >
                <span
                  className="flex-1"
                  style={{ backgroundColor: preset.colors.background }}
                />
                <span
                  className="flex-1"
                  style={{ backgroundColor: preset.colors.accent }}
                />
                <span
                  className="flex-1"
                  style={{ backgroundColor: preset.colors.titleText }}
                />
                <span
                  className="flex-1"
                  style={{ backgroundColor: preset.colors.bodyText }}
                />
                <span
                  className="flex-1"
                  style={{ backgroundColor: preset.colors.photoOverlay }}
                />
              </span>
              <span className="block truncate text-xs font-semibold text-(--maker-ink-soft)">
                {preset.name}
              </span>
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
                const selected =
                  cardStyle.colors[role.id].toLowerCase() ===
                  swatch.hex.toLowerCase();
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    className={`cursor-pointer flex size-10 shrink-0 items-center justify-center rounded-lg border-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--maker-accent-deep) ${selected ? "border-(--maker-ink) ring-2 ring-(--maker-accent-ring)" : "border-(--maker-white) ring-1 ring-(--maker-border-ring)"}`}
                    style={{
                      backgroundColor: swatch.hex,
                      color: pickReadableInk(swatch.hex, "#FFFFFF", "#3D2B1F"),
                    }}
                    aria-label={`${swatch.name}, mã màu ${swatch.hex}`}
                    aria-pressed={selected}
                    title={`${swatch.name} · ${swatch.hex}`}
                    onClick={() => updateColor(role.id, swatch.hex)}
                  >
                    {selected && <Check size={17} aria-hidden="true" />}
                  </button>
                );
              })}
              <label className="relative flex h-10 min-w-22 cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-[var(--maker-border-focus)] bg-white px-2 text-[var(--maker-ink-soft)] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--maker-accent-deep)]">
                <input
                  type="color"
                  value={cardStyle.colors[role.id]}
                  onChange={(event) => updateColor(role.id, event.target.value)}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  aria-label={`Màu khác, mã màu ${cardStyle.colors[role.id]}`}
                />
                {isCustomColor(role.id, cardStyle) ? (
                  <Check size={14} aria-hidden="true" />
                ) : (
                  <Plus size={14} aria-hidden="true" />
                )}
                <span className="min-w-0">
                  <span className="block text-[0.62rem] font-semibold leading-tight">
                    Màu khác
                  </span>
                  <span className="block text-[0.55rem] leading-tight">
                    {cardStyle.colors[role.id].toUpperCase()}
                  </span>
                </span>
              </label>
            </div>
          </fieldset>
        ))}
      </div>

      {contrastWarnings.length > 0 && (
        <ul
          className="mt-3 space-y-2 rounded-lg border border-[var(--maker-border-warning)] bg-[var(--maker-surface-warning)] px-3 py-2 text-xs leading-5 text-[var(--maker-text-warning)]"
          role="status"
          aria-live="polite"
        >
          {contrastWarnings.map((warning) => (
            <li key={warning.label}>
              Độ tương phản giữa {warning.label} là {warning.ratio.toFixed(1)}
              :1, thấp hơn mức {warning.minRatio}:1. Hãy chọn màu dễ đọc hơn.
            </li>
          ))}
        </ul>
      )}

      <Button
        type="button"
        variant="outline"
        className="mt-5 w-full cursor-pointer"
        disabled={disabled}
        onClick={onReset}
      >
        <RotateCcw size={15} /> Đặt lại giao diện
      </Button>
    </section>
  );
}

type FontDropdownProps = {
  label: string;
  value: CardFontId;
  disabled: boolean;
  onChange: (fontId: CardFontId) => void;
};

function FontDropdown({ label, value, disabled, onChange }: FontDropdownProps) {
  const selectedFont = getCardFont(value);

  return (
    <div className="mt-5 min-w-0">
      <p className="maker-label mb-2">{label}</p>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            className="maker-input flex w-full min-w-0 items-center justify-between gap-3 text-left cursor-pointer"
            aria-label={label}
          >
            <span
              className={`${selectedFont.nextFont.variable} min-w-0 truncate`}
              style={{
                fontFamily: `var(${selectedFont.cssVar}), Georgia, serif`,
              }}
            >
              {selectedFont.label}
            </span>
            <ChevronDown
              size={16}
              aria-hidden="true"
              className="shrink-0 text-(--maker-text-muted-soft)"
            />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          className="max-h-64 w-(--radix-dropdown-menu-trigger-width) max-w-[calc(100vw-2rem)] overflow-x-hidden overflow-y-auto rounded-xl border border-[var(--maker-border)] bg-[var(--maker-surface-soft)] p-1.5 text-[var(--maker-ink)] shadow-xl"
        >
          <DropdownMenuRadioGroup
            value={value}
            aria-label={label}
            onValueChange={(fontId) => {
              const nextFont = CARD_FONTS.find((font) => font.id === fontId);
              if (nextFont) onChange(nextFont.id);
            }}
          >
            {CARD_FONTS.map((font) => (
              <DropdownMenuRadioItem
                key={font.id}
                value={font.id}
                className="h-auto min-h-11 min-w-0 items-start rounded-lg py-2 pl-2 pr-8 text-(--maker-ink) focus:bg-(--maker-surface-cream) focus:text-(--maker-ink) data-[state=checked]:bg-[var(--maker-surface-selected)] cursor-pointer"
              >
                <span
                  className={`${font.nextFont.variable} block min-w-0 flex-1 whitespace-normal`}
                >
                  <span
                    className="block wrap-break-word text-sm font-semibold"
                    style={{
                      fontFamily: `var(${font.cssVar}), Georgia, serif`,
                    }}
                  >
                    {font.label}
                  </span>
                  <span
                    className="block whitespace-normal wrap-break-word text-xs leading-5 text-[var(--maker-text-muted-deep)]"
                    style={{
                      fontFamily: `var(${font.cssVar}), Georgia, serif`,
                    }}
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
  );
}

function isCustomColor(role: CardColorRole, style: CardStyle): boolean {
  return !CARD_COLOR_SWATCHES[role].some(
    (swatch) => swatch.hex.toLowerCase() === style.colors[role].toLowerCase(),
  );
}

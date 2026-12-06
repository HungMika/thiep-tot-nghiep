"use client";

import { SlidersHorizontal } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import type {
  TemplateDefinition,
  TemplateOptions,
  TemplateOptionValue,
} from "../domain/types";
import { Field, RangeField } from "./form-fields";

type TemplateOptionsPanelProps = {
  template: TemplateDefinition;
  values: TemplateOptions;
  disabled: boolean;
  onChange: (key: string, value: TemplateOptionValue) => void;
};

export function TemplateOptionsPanel({
  template,
  values,
  disabled,
  onChange,
}: TemplateOptionsPanelProps) {
  if (template.options.length === 0) return null;

  return (
    <section className="maker-panel">
      <div className="maker-section-heading">
        <span className="maker-section-icon">
          <SlidersHorizontal size={18} />
        </span>
        <div>
          <p className="maker-eyebrow">TÙY CHỈNH BỐ CỤC</p>
          <h2>{template.name}</h2>
        </div>
      </div>

      <div className="space-y-4">
        {template.options.map((option) => {
          const value = values[option.key] ?? option.default;
          if (option.type === "range") {
            const storedValue =
              typeof value === "number" ? value : option.default;
            const computedMax = option.maxFor
              ? option.maxFor(values, template.size)
              : option.max;
            const effectiveMax = Math.max(
              option.min,
              Math.min(
                option.max,
                Number.isFinite(computedMax) ? computedMax : option.max,
              ),
            );
            const clampedValue = Math.min(
              effectiveMax,
              Math.max(option.min, storedValue),
            );
            const displayedMax = Number(effectiveMax.toFixed(1));

            return (
              <div key={option.key} className="space-y-1">
                <RangeField
                  label={option.label}
                  value={clampedValue}
                  min={option.min}
                  max={effectiveMax}
                  step={option.step}
                  suffix={option.unit}
                  layout="stacked"
                  disabled={disabled}
                  onChange={(nextValue) => onChange(option.key, nextValue)}
                />
                {storedValue > effectiveMax && (
                  <p className="text-xs leading-5 text-(--maker-text-warning)">
                    Đã giới hạn ở {displayedMax}
                    {option.unit} để nội dung không bị che.
                  </p>
                )}
              </div>
            );
          }

          if (option.type === "toggle") {
            const checked = typeof value === "boolean" ? value : option.default;
            const id = `template-option-${option.key}`;

            return (
              <div
                key={option.key}
                className="flex items-center justify-between gap-3"
              >
                <label htmlFor={id} className="maker-label cursor-pointer">
                  {option.label}
                </label>
                <Switch
                  id={id}
                  checked={checked}
                  disabled={disabled}
                  onCheckedChange={(next) => onChange(option.key, next)}
                />
              </div>
            );
          }

          return (
            <Field
              key={option.key}
              htmlFor={`template-option-${option.key}`}
              label={option.label}
            >
              <select
                id={`template-option-${option.key}`}
                className="maker-input"
                value={typeof value === "string" ? value : option.default}
                disabled={disabled}
                onChange={(event) => onChange(option.key, event.target.value)}
              >
                {option.options.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </Field>
          );
        })}
      </div>
    </section>
  );
}

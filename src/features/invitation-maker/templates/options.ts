import type { TemplateDefinition, TemplateOptions } from "../domain/types";

export function readRangeOption(
  template: TemplateDefinition,
  options: TemplateOptions,
  key: string,
): number {
  const option = template.options.find((candidate) => candidate.key === key);
  if (!option || option.type !== "range") return 0;

  const value = options[key];
  if (typeof value !== "number" || !Number.isFinite(value))
    return option.default;
  return Math.min(option.max, Math.max(option.min, value));
}

export function readSelectOption(
  template: TemplateDefinition,
  options: TemplateOptions,
  key: string,
): string {
  const option = template.options.find((candidate) => candidate.key === key);
  if (!option || option.type !== "select") return "";

  const value = options[key];
  return typeof value === "string" ? value : option.default;
}

export function readToggleOption(
  template: TemplateDefinition,
  options: TemplateOptions,
  key: string,
): boolean {
  const option = template.options.find((candidate) => candidate.key === key);
  if (!option || option.type !== "toggle") return false;

  const value = options[key];
  return typeof value === "boolean" ? value : option.default;
}

import type {
  TemplateDefinition,
  TemplateId,
  TemplateOptions,
} from "../domain/types";
import { curveGeometry } from "../domain/curve-geometry";
import { diagonalGeometry } from "../domain/diagonal-geometry";
import { landscapeGeometry } from "../domain/landscape-geometry";

const contrastPairs: TemplateDefinition["contrastPairs"] = [
  {
    foreground: "bodyText",
    background: "background",
    label: "chữ nội dung trên nền thiệp",
    minRatio: 4.5,
  },
  {
    foreground: "accent",
    background: "background",
    label: "màu nhấn trên nền thiệp",
    minRatio: 3,
  },
  {
    foreground: "titleText",
    background: "photoOverlay",
    label: "chữ tiêu đề trên lớp phủ ảnh",
    minRatio: 4.5,
  },
];

const eventFields: TemplateDefinition["fields"] = {
  graduateName: "required",
  schoolName: "optional",
  venue: "optional",
  contact: "optional",
  eventDate: "required",
};

export const TEMPLATE_DEFINITIONS = {
  "warm-graduation": {
    id: "warm-graduation",
    name: "Dấu mốc thanh xuân",
    description:
      "Thiết kế trang nhã với ảnh nền riêng và tên khách mời nổi bật.",
    size: { width: 420, height: 630, pixelRatio: 3 },
    printSizeMm: { width: 100, height: 150 },
    fields: eventFields,
    options: [
      {
        key: "seamSoftness",
        label: "Độ hòa viền ảnh",
        type: "range",
        min: 0,
        max: 100,
        step: 1,
        default: 30,
        unit: "%",
      },
      {
        key: "photoShade",
        label: "Độ đậm lớp phủ ảnh",
        type: "range",
        min: 0,
        max: 80,
        step: 1,
        default: 35,
        unit: "%",
      },
    ],
    contrastPairs,
  },
  "diagonal-split": {
    id: "diagonal-split",
    name: "Đường chéo",
    description: "Ảnh và phần thông tin được ngăn cách bằng đường chéo.",
    size: { width: 420, height: 630, pixelRatio: 3 },
    printSizeMm: { width: 100, height: 150 },
    fields: eventFields,
    options: [
      {
        key: "angle",
        label: "Góc đường chia",
        type: "range",
        min: 10,
        max: 45,
        step: 1,
        default: 27,
        unit: "°",
        maxFor: (options, size) =>
          diagonalGeometry({
            angleDeg: 45,
            seamPosition:
              (readOptionNumber(options, "seamPosition", 64) / 100) *
              size.height,
            direction: options.direction === "left" ? "left" : "right",
            width: size.width,
            height: size.height,
          }).maxSafeAngleDeg,
      },
      {
        key: "seamPosition",
        label: "Vị trí đường chia",
        type: "range",
        min: 48,
        max: 74,
        step: 1,
        default: 64,
        unit: "% chiều cao",
      },
      {
        key: "direction",
        label: "Hướng đường chéo",
        type: "select",
        options: [
          { value: "right", label: "Chếch xuống bên phải" },
          { value: "left", label: "Chếch xuống bên trái" },
        ],
        default: "right",
      },
      {
        key: "seamSoftness",
        label: "Độ mềm đường chia",
        type: "range",
        min: 0,
        max: 48,
        step: 1,
        default: 14,
        unit: "đv",
      },
      {
        key: "photoShade",
        label: "Độ đậm lớp phủ ảnh",
        type: "range",
        min: 0,
        max: 80,
        step: 1,
        default: 35,
        unit: "%",
      },
      {
        key: "seamLine",
        label: "Hiện đường viền phân cách",
        type: "toggle",
        default: false,
      },
    ],
    contrastPairs,
  },
  "landscape-split": {
    id: "landscape-split",
    name: "Ngang thanh lịch",
    description: "Bố cục ngang với ảnh bên trái và nội dung bên phải.",
    size: { width: 630, height: 420, pixelRatio: 3 },
    printSizeMm: { width: 150, height: 100 },
    fields: eventFields,
    options: [
      {
        key: "edgeSlant",
        label: "Độ nghiêng cạnh ảnh",
        type: "range",
        min: 0,
        max: 20,
        step: 1,
        default: 10,
        unit: "°",
        maxFor: (options, size) =>
          landscapeGeometry({
            edgeSlantDeg: 20,
            edgePositionPercent: readOptionNumber(options, "edgePosition", 47),
            width: size.width,
            height: size.height,
          }).maxSafeSlantDeg,
      },
      {
        key: "edgePosition",
        label: "Vị trí cạnh ảnh",
        type: "range",
        min: 35,
        max: 60,
        step: 1,
        default: 47,
        unit: "%",
      },
      {
        key: "seamSoftness",
        label: "Độ mềm đường chia",
        type: "range",
        min: 0,
        max: 48,
        step: 1,
        default: 14,
        unit: "đv",
      },
      {
        key: "photoShade",
        label: "Độ đậm lớp phủ ảnh",
        type: "range",
        min: 0,
        max: 80,
        step: 1,
        default: 35,
        unit: "%",
      },
      {
        key: "seamLine",
        label: "Hiện đường viền phân cách",
        type: "toggle",
        default: false,
      },
    ],
    contrastPairs,
  },
  "arch-frame": {
    id: "arch-frame",
    name: "Khung vòm",
    description: "Ảnh chân dung trong khung vòm cùng phần thông tin cân đối.",
    size: { width: 420, height: 630, pixelRatio: 3 },
    printSizeMm: { width: 100, height: 150 },
    fields: eventFields,
    options: [
      {
        key: "photoShade",
        label: "Độ đậm lớp phủ ảnh",
        type: "range",
        min: 0,
        max: 80,
        step: 1,
        default: 35,
        unit: "%",
      },
      {
        key: "outlineOffset",
        label: "Khoảng cách viền vòm",
        type: "range",
        min: 0,
        max: 24,
        step: 1,
        default: 9,
        unit: "đv",
      },
      {
        key: "showOutline",
        label: "Hiện viền vòm",
        type: "toggle",
        default: true,
      },
    ],
    contrastPairs,
  },
  "floating-card": {
    id: "floating-card",
    name: "Thiệp nổi",
    description: "Tấm thông tin nổi trên ảnh nền toàn khung.",
    size: { width: 420, height: 630, pixelRatio: 3 },
    printSizeMm: { width: 100, height: 150 },
    fields: eventFields,
    options: [
      {
        key: "cardTop",
        label: "Vị trí đầu thẻ",
        type: "range",
        min: 55,
        max: 70,
        step: 1,
        default: 62,
        unit: "%",
      },
      {
        key: "cardRadius",
        label: "Độ bo góc thẻ",
        type: "range",
        min: 10,
        max: 40,
        step: 1,
        default: 26,
        unit: "đv",
      },
      {
        key: "photoShade",
        label: "Độ đậm lớp phủ ảnh",
        type: "range",
        min: 0,
        max: 80,
        step: 1,
        default: 35,
        unit: "%",
      },
    ],
    contrastPairs,
  },
  "curve-split": {
    id: "curve-split",
    name: "Đường cong",
    description: "Ảnh và nội dung được chia bằng đường cong mềm mại.",
    size: { width: 540, height: 540, pixelRatio: 3 },
    printSizeMm: { width: 150, height: 150 },
    fields: eventFields,
    options: [
      {
        key: "curveDepth",
        label: "Độ sâu đường cong",
        type: "range",
        min: 0,
        max: 120,
        step: 1,
        default: 75,
        unit: "đv",
        maxFor: (options, size) =>
          curveGeometry({
            curveDepth: readOptionNumber(options, "curveDepth", 120),
            width: size.width,
            height: size.height,
          }).maxDepth,
      },
      {
        key: "seamSoftness",
        label: "Độ mềm đường chia",
        type: "range",
        min: 0,
        max: 48,
        step: 1,
        default: 14,
        unit: "đv",
      },
      {
        key: "photoShade",
        label: "Độ đậm lớp phủ ảnh",
        type: "range",
        min: 0,
        max: 80,
        step: 1,
        default: 35,
        unit: "%",
      },
      {
        key: "seamLine",
        label: "Hiện đường viền phân cách",
        type: "toggle",
        default: false,
      },
    ],
    contrastPairs,
  },
} satisfies Record<TemplateId, TemplateDefinition>;

export const GRADUATION_TEMPLATE = TEMPLATE_DEFINITIONS["warm-graduation"];
export const INVITATION_TEMPLATES: readonly TemplateDefinition[] =
  Object.values(TEMPLATE_DEFINITIONS);

export function createTemplateOptionDefaults(
  template: TemplateDefinition,
): TemplateOptions {
  const defaults: TemplateOptions = {};
  for (const option of template.options) defaults[option.key] = option.default;
  return defaults;
}

export function createAllTemplateOptionDefaults(): Partial<
  Record<TemplateId, TemplateOptions>
> {
  const defaults: Partial<Record<TemplateId, TemplateOptions>> = {};
  for (const template of INVITATION_TEMPLATES)
    defaults[template.id] = createTemplateOptionDefaults(template);
  return defaults;
}

function readOptionNumber(
  options: TemplateOptions,
  key: string,
  fallback: number,
): number {
  const value = options[key];
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

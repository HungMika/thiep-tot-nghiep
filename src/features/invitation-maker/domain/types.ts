import type { CardFontId } from "../config/card-fonts";

export type Recipient = {
  id: string;
  name: string;
};

export type EventDetails = {
  graduateName: string;
  schoolName: string;
  venue: string;
  contact: string;
  eventDate: string;
};

export type BackgroundSettings = {
  positionX: number;
  positionY: number;
  zoom: number;
  blur: number;
};

export type TemplateId =
  | "warm-graduation"
  | "diagonal-split"
  | "landscape-split"
  | "arch-frame"
  | "floating-card"
  | "curve-split";

export type TemplateOptionValue = number | string | boolean;

export type TemplateOptions = Record<string, TemplateOptionValue>;

export type TemplateOptionRange = {
  key: string;
  label: string;
  type: "range";
  min: number;
  max: number;
  step: number;
  default: number;
  unit: string;
  maxFor?: (
    options: TemplateOptions,
    size: { width: number; height: number },
  ) => number;
};

export type TemplateOptionSelect = {
  key: string;
  label: string;
  type: "select";
  options: readonly { value: string; label: string }[];
  default: string;
};

export type TemplateOptionToggle = {
  key: string;
  label: string;
  type: "toggle";
  default: boolean;
};

export type TemplateOptionSpec =
  | TemplateOptionRange
  | TemplateOptionSelect
  | TemplateOptionToggle;

export type CardColorRole =
  | "background"
  | "accent"
  | "titleText"
  | "bodyText"
  | "photoOverlay";

export type CardColors = Record<CardColorRole, string>;

export type CardContrastPair = {
  foreground: CardColorRole;
  background: CardColorRole;
  label: string;
  minRatio: number;
};

export type CardStyle = {
  presetId: string;
  titleFontId: CardFontId;
  bodyFontId: CardFontId;
  colors: CardColors;
};

export type InvitationProject = {
  templateId: TemplateId;
  templateOptions: Partial<Record<TemplateId, TemplateOptions>>;
  event: EventDetails;
  backgroundSettings: BackgroundSettings;
  cardStyle: CardStyle;
  recipients: Recipient[];
};

export type TemplateDefinition = {
  id: TemplateId;
  name: string;
  description: string;
  size: { width: number; height: number; pixelRatio: number };
  printSizeMm: { width: number; height: number };
  fields: Record<keyof EventDetails, "required" | "optional" | "unused">;
  options: readonly TemplateOptionSpec[];
  contrastPairs: readonly CardContrastPair[];
};

export type TemplateRendererProps = {
  content: InvitationViewModel;
  theme: CardStyle;
  photo?: { url: string; settings: BackgroundSettings };
  options: TemplateOptions;
  size: TemplateDefinition["size"];
  exportMode?: boolean;
  rootRef?: import("react").Ref<HTMLElement>;
};

export type InvitationViewModel = {
  graduateName: string;
  schoolName: string;
  venue: string;
  contact: string;
  eventDate: string;
  recipientName: string;
  placeholders: {
    graduateName: boolean;
    recipientName: boolean;
    eventDate: boolean;
  };
};

export type BackgroundAsset = {
  originalFile: File;
  renderBlob: Blob;
  objectUrl: string;
  width: number;
  height: number;
};

export type GeneratedInvitation = {
  recipientId: string;
  recipientName: string;
  fileName: string;
  baseName: string;
  blob: Blob;
};

export type GenerationFailure = {
  recipientId: string;
  recipientName: string;
  message: string;
  cause: unknown;
};

export type FormErrors = {
  graduateName?: string;
  schoolName?: string;
  venue?: string;
  eventDate?: string;
  contact?: string;
  recipientList?: string;
  recipients: Record<string, string>;
};

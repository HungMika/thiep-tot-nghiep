export type Recipient = {
  id: string
  name: string
}

export type EventDetails = {
  graduateName: string
  schoolName?: string
  venue?: string
  contact?: string
  eventDate: string
}

export type BackgroundSettings = {
  positionX: number
  positionY: number
  zoom: number
  blur: number
  edgeFade: number
}

export type CardFontId =
  | "playfair-display"
  | "lora"
  | "cormorant-garamond"
  | "merriweather"
  | "be-vietnam-pro"
  | "montserrat"
  | "dancing-script"
  | "quicksand"

export type CardColorRole = "background" | "accent" | "titleText" | "bodyText" | "photoOverlay"

export type CardColors = Record<CardColorRole, string>

export type CardStyle = {
  presetId: string
  titleFontId: CardFontId
  bodyFontId: CardFontId
  colors: CardColors
  shadeOpacity: number
  bodyBlend: {
    bodyEdgeBlur: number
    bodyEdgeFade: number
  }
}

export type InvitationProject = {
  id: string
  templateId: string
  event: EventDetails
  backgroundSettings: BackgroundSettings
  cardStyle: CardStyle
  recipients: Recipient[]
}

export type TemplateDefinition = {
  id: string
  name: string
  description: string
  width: number
  height: number
  pixelRatio: number
}

export type BackgroundAsset = {
  originalFile: File
  renderBlob: Blob
  objectUrl: string
  width: number
  height: number
}

export type GeneratedInvitation = {
  recipientId: string
  recipientName: string
  fileName: string
  blob: Blob
}

export type GenerationFailure = {
  recipientId: string
  recipientName: string
  message: string
}

export type FormErrors = {
  graduateName?: string
  eventDate?: string
  contact?: string
  recipients: Record<string, string>
}

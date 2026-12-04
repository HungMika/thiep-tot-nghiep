"use client"

/* eslint-disable @next/next/no-img-element -- The local background is captured directly by html-to-image. */

import { forwardRef } from "react"
import { MapPin, Phone } from "lucide-react"
import { cardStyleToCssVars } from "../config/card-style"
import { CARD_FONT_VARIABLE_CLASSES } from "../config/card-fonts"
import { formatEventDate } from "../domain/format"
import type { BackgroundSettings, CardFontId, CardStyle, EventDetails, Recipient, TemplateDefinition } from "../domain/types"

type InvitationTemplateProps = {
  event: EventDetails
  recipient: Recipient
  template: TemplateDefinition
  backgroundUrl?: string
  backgroundSettings: BackgroundSettings
  cardStyle: CardStyle
  exportMode?: boolean
}

type NameFontThresholds = {
  graduate: readonly [number, number, number, number]
  recipient: readonly [number, number, number, number]
}

const NAME_FONT_THRESHOLDS: Record<CardFontId, NameFontThresholds> = {
  "playfair-display": { graduate: [24, 40, 64, 100], recipient: [22, 38, 62, 100] },
  lora: { graduate: [23, 39, 62, 98], recipient: [21, 36, 59, 96] },
  "cormorant-garamond": { graduate: [30, 48, 76, 112], recipient: [26, 44, 72, 110] },
  merriweather: { graduate: [20, 34, 54, 88], recipient: [18, 32, 52, 88] },
  "be-vietnam-pro": { graduate: [23, 38, 60, 96], recipient: [20, 34, 56, 94] },
  montserrat: { graduate: [20, 34, 54, 88], recipient: [18, 31, 50, 86] },
  "dancing-script": { graduate: [26, 42, 68, 106], recipient: [22, 38, 62, 100] },
  quicksand: { graduate: [21, 36, 58, 94], recipient: [19, 33, 54, 92] },
}

export const InvitationTemplate = forwardRef<HTMLDivElement, InvitationTemplateProps>(
  function InvitationTemplate({
    event,
    recipient,
    template,
    backgroundUrl,
    backgroundSettings,
    cardStyle,
    exportMode = false,
  }, ref) {
    const recipientName = recipient.name.trim() || "Tên người nhận"
    const graduateName = event.graduateName.trim() || "Tên người tốt nghiệp"
    const eventDate = formatEventDate(event.eventDate)
    const graduateFontSize = getNameFontSize(graduateName.length, cardStyle.titleFontId, "graduate")
    const recipientFontSize = getNameFontSize(recipientName.length, cardStyle.titleFontId, "recipient")
    const blur = Math.min(20, Math.max(0, backgroundSettings.blur ?? 0))
    const edgeFade = Math.min(100, Math.max(0, backgroundSettings.edgeFade ?? 30))
    const fontClasses = `${CARD_FONT_VARIABLE_CLASSES[cardStyle.titleFontId]} ${CARD_FONT_VARIABLE_CLASSES[cardStyle.bodyFontId]}`

    return (
      <article
        ref={ref}
        className={`invitation-artboard ${backgroundUrl ? "invitation-artboard-with-photo" : ""} ${fontClasses}`}
        data-title-font={cardStyle.titleFontId}
        data-body-font={cardStyle.bodyFontId}
        style={{
          ...(exportMode
            ? { width: template.width, height: template.height, maxWidth: "none" }
            : { width: "100%", maxWidth: template.width, aspectRatio: `${template.width}/${template.height}` }),
          ...cardStyleToCssVars(cardStyle),
        }}
        aria-label={`Bản xem trước thiệp mời dành cho ${recipientName}`}
      >
        {backgroundUrl ? (
          <img
            src={backgroundUrl}
            alt=""
            className="invitation-artboard-photo"
            style={{
              objectPosition: `${backgroundSettings.positionX}% ${backgroundSettings.positionY}%`,
              filter: `blur(${blur * 0.2}cqw)`,
              transform: `scale(${backgroundSettings.zoom * (1 + blur / 100)})`,
            }}
          />
        ) : (
          <div className="invitation-artboard-default" aria-hidden="true" />
        )}

        {backgroundUrl && (
          <div
            className="invitation-artboard-photo-fade"
            style={{ height: `${(42 * edgeFade) / 100}%` }}
            aria-hidden="true"
          />
        )}

        <div className="invitation-artboard-shade" aria-hidden="true" />

        <header className="invitation-header">
          <span className="invitation-kicker">THIỆP MỜI TỐT NGHIỆP</span>
          <h2 className="invitation-graduate" style={{ fontSize: graduateFontSize }}>{graduateName}</h2>
          {event.schoolName?.trim() && <p className="invitation-school">{event.schoolName.trim()}</p>}
        </header>

        <div className="invitation-body">
          <div className="invitation-body-blend" aria-hidden="true" />
          <span className="invitation-accent" aria-hidden="true" />
          <p className="invitation-body-kicker">LỄ TỐT NGHIỆP</p>
          <p className="invitation-recipient-label">TRÂN TRỌNG KÍNH MỜI</p>
          <p className="invitation-recipient" style={{ fontSize: recipientFontSize }}>
            {recipientName}
          </p>
          <p className="invitation-message">
            Đến chung vui cùng {event.graduateName.trim() || "tôi"} trong ngày đặc biệt này.
          </p>

          <div className="invitation-date-block">
            <span className="invitation-date-label">NGÀY DIỄN RA</span>
            <span className="invitation-date-value">{eventDate || "DD/MM/YYYY"}</span>
          </div>

          {event.venue?.trim() && (
            <div className="invitation-venue">
              <MapPin size="1em" aria-hidden="true" className="invitation-venue-icon" />
              <span className="invitation-venue-text">{event.venue.trim()}</span>
            </div>
          )}
          {event.contact?.trim() && (
            <div className="invitation-contact">
              <Phone size="1em" aria-hidden="true" className="invitation-contact-icon" />
              <span className="invitation-contact-text">{event.contact.trim()}</span>
            </div>
          )}
        </div>
      </article>
    )
  }
)

function getNameFontSize(length: number, fontId: CardFontId, role: keyof NameFontThresholds): string {
  const [small, medium, large, extraLarge] = NAME_FONT_THRESHOLDS[fontId][role]
  if (length > extraLarge) return "3.4cqw"
  if (length > large) return "4.2cqw"
  if (length > medium) return "5.1cqw"
  if (length > small) return "6.3cqw"
  return role === "graduate" ? "7.7cqw" : "7.4cqw"
}
